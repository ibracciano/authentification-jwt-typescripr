import React, { useState, useEffect } from "react";
import { useAuthStore } from "../store/authStore";

/**
 * Ce composant gère l'affichage et la logique pour activer ou désactiver
 * l'authentification multifacteur (MFA/2FA).
 */
const MfaSetup: React.FC = () => {
  // --- 1. Accès au store Zustand ---
  // On récupère toutes les actions et les états nécessaires.
  const {
    userProfile,
    fetchUserProfile,
    setupMfa,
    verifyMfa,
    disableMfa,
    mfaSetupData, // Contient l'URL du QR Code quand il est généré
    isLoading,
    error,
    clearError,
  } = useAuthStore();

  // État local pour stocker le code à 6 chiffres entré par l'utilisateur
  const [mfaToken, setMfaToken] = useState("");

  // --- 2. Chargement des données initiales ---
  // Au chargement du composant, on vérifie l'état actuel du MFA de l'utilisateur.
  useEffect(() => {
    // Nettoie les erreurs précédentes au cas où
    clearError();
    // Récupère les informations à jour du profil, y compris `isMfaEnabled`
    fetchUserProfile();
  }, [fetchUserProfile, clearError]);

  // --- 3. Gestion des clics ---
  // Déclenche le processus d'activation en appelant le store
  const handleEnableClick = () => {
    setupMfa();
  };

  // Tente de désactiver le MFA après confirmation
  const handleDisableClick = async () => {
    if (
      window.confirm(
        "Êtes-vous sûr de vouloir désactiver l'authentification à deux facteurs ?"
      )
    ) {
      await disableMfa();
    }
  };

  // Tente de vérifier le code à 6 chiffres pour finaliser l'activation
  const handleVerifyClick = async () => {
    await verifyMfa(mfaToken);
    // Si la vérification réussit, le `userProfile` sera mis à jour
    // et le composant se ré-affichera dans l'état "Activé".
  };

  // --- 4. Rendu du composant ---
  if (!userProfile) {
    return <div>Chargement des paramètres de sécurité...</div>;
  }

  const isMfaEnabled = userProfile.isMfaEnabled;

  return (
    <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800">
        Authentification à deux facteurs
      </h3>
      <p className="mt-1 text-sm text-gray-600">
        Ajoutez une couche de sécurité supplémentaire à votre compte avec la
        2FA.
      </p>
      <p className="mt-2 text-sm">
        Statut actuel :{" "}
        <span
          className={`font-bold ${
            isMfaEnabled ? "text-green-600" : "text-red-600"
          }`}
        >
          {isMfaEnabled ? "Activé" : "Désactivé"}
        </span>
      </p>

      {/* --- Section principale qui change selon l'état --- */}
      <div className="mt-4">
        {/* CAS 1: Le MFA est activé */}
        {isMfaEnabled && (
          <button
            onClick={handleDisableClick}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
          >
            {isLoading ? "Désactivation..." : "Désactiver la 2FA"}
          </button>
        )}

        {/* CAS 2: Le MFA est désactivé ET le processus d'activation n'a pas commencé */}
        {!isMfaEnabled && !mfaSetupData && (
          <button
            onClick={handleEnableClick}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-white bg-gray-800 rounded-md hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50"
          >
            {isLoading ? "Chargement..." : "Activer la 2FA"}
          </button>
        )}

        {/* CAS 3: Le processus d'activation est en cours (le QR Code est disponible) */}
        {!isMfaEnabled && mfaSetupData && (
          <div className="p-4 mt-4 border border-gray-300 rounded-md">
            <p className="font-semibold">Étape 1: Scannez ce QR Code</p>
            <p className="text-sm text-gray-600">
              Utilisez une application comme Google Authenticator, Authy ou
              Microsoft Authenticator.
            </p>
            <div className="my-4">
              <img
                src={mfaSetupData.qrCodeUrl}
                alt="QR Code pour l'activation du MFA"
                className="mx-auto"
              />
            </div>

            <p className="font-semibold mt-4">
              Étape 2: Entrez le code de vérification
            </p>
            <div className="flex items-center mt-2 space-x-2">
              <input
                type="text"
                value={mfaToken}
                onChange={(e) => setMfaToken(e.target.value)}
                placeholder="Code à 6 chiffres"
                maxLength={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleVerifyClick}
                disabled={isLoading || mfaToken.length !== 6}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? "Vérification..." : "Vérifier"}
              </button>
            </div>
          </div>
        )}

        {/* Affichage des erreurs */}
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
};

export default MfaSetup;
