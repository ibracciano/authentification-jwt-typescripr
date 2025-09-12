/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import axios from "axios";

interface Session {
  _id: string;
  userAgent: string;
  ipAddress: string;
  browser: string;
  lastActivity: string;
  createdAt: string;
  expires: string;
  isCurrent: boolean;
  plateform: string;
  os: string;
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

interface UserProfile {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  isVerified: boolean;
  createdAt: string;
  isMfaEnabled: boolean; // Ajouté pour connaître l'état du MFA
}

type ErrorFormType = {
  location: string;
  msg: string;
  path: string;
  type: string;
  value: string;
};

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  userProfile: UserProfile | null;
  errorForm: ErrorFormType[] | null;
  sessions: Session[] | null;
  sessionStats: any;
  // --- Nouveaux états pour le MFA ---
  /**
   * Vrai si l'utilisateur a entré son mot de passe mais doit encore fournir un token MFA.
   */
  mfaRequired: boolean;
  /**
   * Stocke les données nécessaires à l'enrôlement du MFA, comme l'URL du QR Code.
   */
  mfaSetupData: { qrCodeUrl: string } | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => Promise<void>;
  logout: (skipApiCall?: boolean) => Promise<void>;
  refreshToken: () => Promise<void>;
  clearError: () => void;
  fetchUserProfile: () => Promise<void>;
  fetchSessions: () => Promise<void>;
  terminateSession: (sessionId: string) => Promise<void>;
  terminateAllOtherSessions: () => Promise<void>;
  getSessionStats: () => Promise<void>;
  // --- Nouvelles actions pour le MFA ---
  /**
   * Démarre le processus d'enrôlement du MFA et récupère le QR Code.
   */
  setupMfa: () => Promise<void>;
  /**
   * Vérifie le token MFA (pour l'enrôlement ou la connexion).
   * @param token Le code à 6 chiffres de l'application d'authentification.
   */
  verifyMfa: (token: string) => Promise<void>;
  /**
   * Désactive le MFA pour l'utilisateur.
   */
  disableMfa: () => Promise<void>;
}

const API_URL = import.meta.env.VITE_APP_API_URL;

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        userProfile: null,
        errorForm: null,
        sessions: null,
        sessionStats: null,
        // Initialisation des nouveaux états MFA
        mfaRequired: false,
        mfaSetupData: null,

        login: async (email: string, password: string) => {
          set({ isLoading: true, error: null, mfaRequired: false });

          try {
            const response = await axios.post(
              `${API_URL}/auth/login`,
              {
                email,
                password,
              },
              {
                withCredentials: true,
              }
            );

            const { accessToken, user, mfaRequired } = response.data;

            // console.log(accessToken, user);

            if (mfaRequired) {
              // Si le MFA est requis, on ne finalise pas l'authentification.
              // On stocke un token temporaire et on passe à l'étape de vérification MFA.
              set({
                isLoading: false,
                mfaRequired: true,
                accessToken, // Ce token est temporaire, uniquement pour l'appel verifyMfa
                user,
              });
            } else {
              set({
                user,
                accessToken,
                isAuthenticated: true,
                isLoading: false,
                mfaRequired: false,
              });
              axios.defaults.headers.common[
                "Authorization"
              ] = `Bearer ${accessToken}`;
              await get().fetchUserProfile();
            }

            // Charger le profil après la connexion
          } catch (error: any) {
            set({
              error: error.response?.data?.message || "Login failed",
              isLoading: false,
            });
            throw error;
          }
        },

        register: async (
          email: string,
          password: string,
          firstName: string,
          lastName: string
        ) => {
          set({ isLoading: true, error: null });

          try {
            await axios.post(`${API_URL}/auth/register`, {
              email,
              password,
              firstName,
              lastName,
            });

            set({ isLoading: false });
          } catch (error: any) {
            set({
              error: error.response?.data?.message || "Registration failed",
              errorForm: error.response?.data.errors,
              isLoading: false,
            });
            throw error;
          }
        },

        logout: async (skipApiCall: boolean = false) => {
          try {
            if (!skipApiCall) {
              await axios.post(
                `${API_URL}/auth/logout`,
                {},
                {
                  withCredentials: true,
                  headers: {
                    Authorization: `Bearer ${get().accessToken}`,
                  },
                }
              );
            }
          } catch (error) {
            console.error("Logout API error:", error);
          } finally {
            set({
              user: null,
              accessToken: null,
              isAuthenticated: false,
              userProfile: null,
            });

            delete axios.defaults.headers.common["Authorization"];
          }
        },

        // --- Implémentation des nouvelles actions MFA ---

        /**
         * Action pour démarrer l'enrôlement du MFA.
         * Elle appelle le backend pour générer un secret et un QR Code.
         */
        setupMfa: async () => {
          set({ isLoading: true, error: null });
          try {
            const response = await axios.post(
              `${API_URL}/auth/mfa/setup`,
              {},
              {
                headers: { Authorization: `Bearer ${get().accessToken}` },
              }
            );
            // Stocke l'URL du QR Code pour l'afficher à l'utilisateur
            set({
              mfaSetupData: { qrCodeUrl: response.data.qrCodeUrl },
              isLoading: false,
            });
          } catch (error: any) {
            set({
              error: error.response?.data?.message || "MFA setup failed",
              isLoading: false,
            });
            throw error;
          }
        },

        /**
         * Action pour vérifier un token MFA.
         * Utilisée après le login ou pendant l'enrôlement.
         */
        verifyMfa: async (token: string) => {
          set({ isLoading: true, error: null });
          try {
            // Le token JWT (temporaire ou final) est déjà dans l'en-tête grâce au login ou au middleware
            const response = await axios.post(
              `${API_URL}/auth/mfa/verify`,
              { token },
              {
                headers: { Authorization: `Bearer ${get().accessToken}` },
              }
            );

            // Le backend retourne le token d'accès final et les données utilisateur
            const { accessToken, user } = response.data;

            // Finalise l'authentification
            set({
              isAuthenticated: true,
              mfaRequired: false,
              isLoading: false,
              accessToken,
              user,
              mfaSetupData: null, // Nettoie les données de setup
            });
            axios.defaults.headers.common[
              "Authorization"
            ] = `Bearer ${accessToken}`;
            await get().fetchUserProfile();
          } catch (error: any) {
            set({
              error: error.response?.data?.message || "MFA verification failed",
              isLoading: false,
            });
            throw error;
          }
        },

        /**
         * Action pour désactiver le MFA.
         */
        disableMfa: async () => {
          set({ isLoading: true, error: null });
          try {
            await axios.post(
              `${API_URL}/auth/mfa/disable`,
              {},
              {
                headers: { Authorization: `Bearer ${get().accessToken}` },
              }
            );
            set({ isLoading: false });
            // Met à jour le profil utilisateur pour refléter le changement
            await get().fetchUserProfile();
          } catch (error: any) {
            set({
              error: error.response?.data?.message || "Failed to disable MFA",
              isLoading: false,
            });
            throw error;
          }
        },

        // Implémentation des nouvelles actions
        fetchSessions: async () => {
          try {
            const response = await axios.get(`${API_URL}/sessions`);
            // console.log(response.data);
            set({ sessions: response.data });
          } catch (error: any) {
            console.error("Error fetching sessions:", error);
            throw error;
          }
        },

        terminateSession: async (sessionId: string) => {
          try {
            await axios.delete(`${API_URL}/sessions/${sessionId}`);
            set({
              sessions: get().sessions?.filter(
                (session) => session._id !== sessionId
              ),
            });
          } catch (error: any) {
            console.error("Error terminating session:", error);
            throw error;
          }
        },

        terminateAllOtherSessions: async () => {
          try {
            await axios.delete(`${API_URL}/sessions`);
            // Garder seulement la session courante
            set({
              sessions: get().sessions?.filter((session) => session.isCurrent),
            });
          } catch (error: any) {
            console.error("Error terminating other sessions:", error);
            throw error;
          }
        },

        getSessionStats: async () => {
          try {
            const response = await axios.get(`${API_URL}/sessions/stats`);
            set({ sessionStats: response.data });
          } catch (error: any) {
            console.error("Error fetching session stats:", error);
            throw error;
          }
        },

        refreshToken: async () => {
          try {
            const response = await axios.post(
              `${API_URL}/auth/refresh-token`,
              {},
              {
                withCredentials: true,
              }
            );

            const { accessToken } = response.data;

            set({
              accessToken,
              isAuthenticated: true,
            });

            axios.defaults.headers.common[
              "Authorization"
            ] = `Bearer ${accessToken}`;
          } catch (error) {
            await get().logout(true);
            throw error;
          }
        },

        fetchUserProfile: async () => {
          try {
            const response = await axios.get(`${API_URL}/users/profile`, {
              withCredentials: true,
            });
            set({ userProfile: response.data });
          } catch (error: any) {
            console.error("Error fetching user profile:", error);
            if (error.response?.status === 401) {
              await get().logout(true);
            }
          }
        },

        clearError: () => set({ error: null }),
      }),
      {
        name: "jwt-storage",
        partialize: (state) => ({
          user: state.user,
          accessToken: state.accessToken,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    )
  )
);

// Intercepteur Axios
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await useAuthStore.getState().refreshToken();
        return axios(originalRequest);
      } catch (refreshError) {
        await useAuthStore.getState().logout(true);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
