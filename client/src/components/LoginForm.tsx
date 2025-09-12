import React, { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { Link, useNavigate } from "react-router-dom";

const LoginForm: React.FC = () => {
  const { login, isLoading, verifyMfa, mfaRequired, error, clearError } =
    useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaToken, setMfaToken] = useState("");
  const navigate = useNavigate();

  // Gère la soumission du formulaire initial (email + mot de passe)
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      await login(email, password);
      // La redirection se produira si le login est réussi sans MFA,
      // ou le composant passera à l'étape MFA.
      // Si la connexion est réussie sans mfa, on peut naviguer.
      // Note: Le store ne mettra `isAuthenticated` à true que si le MFA n'est pas requis.
      if (!useAuthStore.getState().mfaRequired) {
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Login error:", err);
    }
  };

  // Gère la soumission du token MFA
  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      await verifyMfa(mfaToken);
      // Une fois le MFA vérifié, l'état `isAuthenticated` passera à `true`.
      // La redirection peut alors avoir lieu.
      navigate("/dashboard");
    } catch (err) {
      console.error("Échec de la vérification MFA:", err);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      {/* Affiche le formulaire de mot de passe OU le formulaire MFA */}
      {!mfaRequired ? (
        <form onSubmit={handlePasswordSubmit}>
          <h2 className="text-2xl font-bold mb-6 text-center">Connexion</h2>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="email"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-6">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="password"
            >
              Mot de passe
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isLoading ? "Connexion..." : "Se connecter"}
          </button>

          <div className="flex justify-between pt-2 italic text-blue-400">
            <Link to={"/forgot-password"}>
              <span>Mot de passe oublié</span>
            </Link>
            <Link to={"/register"}>
              <span>Je n'ai pas de compte</span>
            </Link>
          </div>
        </form>
      ) : (
        <form onSubmit={handleMfaSubmit}>
          <h2 className="text-2xl font-bold mb-6 text-center">
            Vérification Requise
          </h2>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <p className="text-center text-gray-600 mb-4">
            Veuillez entrer le code de votre application d'authentification.
          </p>

          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="mfaToken"
            >
              Code de vérification
            </label>
            <input
              type="text"
              id="mfaToken"
              value={mfaToken}
              onChange={(e) => setMfaToken(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              maxLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isLoading ? "Vérification..." : "Vérifier"}
          </button>
        </form>
      )}
    </div>
  );
};

export default LoginForm;
