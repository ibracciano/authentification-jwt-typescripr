import React, { useState, useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import { Link } from "react-router-dom";
import MfaSetup from "./MfaSetup";

const Dashboard: React.FC = () => {
  const { user, logout, userProfile, fetchUserProfile } = useAuthStore();

  const [activeTab, setActiveTab] = useState("profile");
  const [isLoading, setIsLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        await fetchUserProfile();
      } catch (error) {
        console.error("Error loading dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      loadData();
    }
  }, [user, fetchUserProfile]);

  const handleRefreshProfile = async () => {
    setProfileLoading(true);
    try {
      await fetchUserProfile();
    } catch (error) {
      console.error("Error refreshing profile:", error);
      alert("Erreur lors du rafraîchissement du profil");
    } finally {
      setProfileLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                Tableau de bord
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Bonjour, {user?.lastName}</span>
              <button
                onClick={() => logout()}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm"
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Tabs */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab("profile")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "profile"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Profil
              </button>
              <button
                onClick={() => setActiveTab("security")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "security"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Sécurité
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              {activeTab === "profile" && userProfile && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-medium text-gray-900">
                      Informations du profil
                    </h2>
                    <button
                      onClick={handleRefreshProfile}
                      disabled={profileLoading}
                      className="bg-gray-600 text-white px-3 py-1 rounded-md hover:bg-gray-700 transition-colors text-sm disabled:opacity-50"
                    >
                      {profileLoading ? "Actualisation..." : "Actualiser"}
                    </button>
                  </div>

                  {profileLoading && (
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
                    </div>
                  )}

                  {!profileLoading && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Prénom
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {userProfile.firstName}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Nom
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {userProfile.lastName}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Email
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {userProfile.email}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Statut
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {userProfile.isVerified ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              ✓ Vérifié
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              ⚠ Non vérifié
                            </span>
                          )}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Membre depuis
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {formatDate(userProfile.createdAt)}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          ID Utilisateur
                        </label>
                        <p className="mt-1 text-sm text-gray-900 font-mono">
                          {userProfile._id}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "security" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-medium text-gray-900">
                    Paramètres de sécurité
                  </h2>

                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                    <div className="flex">
                      <div className="ml-3">
                        <p className="text-sm text-yellow-700">
                          <strong>
                            Pour votre sécurité, nous vous recommandons de :
                          </strong>
                        </p>
                        <ul className="mt-2 text-sm text-yellow-700 list-disc list-inside space-y-1">
                          <li>Changer votre mot de passe régulièrement</li>
                          <li>Utiliser un mot de passe unique et fort</li>
                          <li>Activer l'authentification à deux facteurs</li>
                          <li>Ne jamais partager vos identifiants</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="text-md font-medium text-gray-900 mb-3">
                        Changer le mot de passe
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Mettez à jour votre mot de passe pour maintenir la
                        sécurité de votre compte.
                      </p>
                      <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm">
                        Modifier le mot de passe
                      </button>
                    </div>

                    {/* <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="text-md font-medium text-gray-900 mb-3">
                        Authentification à deux facteurs
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Ajoutez une couche de sécurité supplémentaire à votre
                        compte avec la 2FA.
                      </p>
                      <button className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors text-sm">
                        Activer la 2FA
                      </button>
                    </div> */}

                    <MfaSetup />

                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="text-md font-medium text-gray-900 mb-3">
                        Journal de connexion
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Consultez l'historique des connexions à votre compte.
                      </p>
                      <Link
                        to={"/sessions"}
                        className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm"
                      >
                        Voir l'historique
                      </Link>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="text-md font-medium text-gray-900 mb-3">
                        Déconnexion sécurisée
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Déconnectez-vous de manière sécurisée de votre compte.
                      </p>
                      <button
                        onClick={() => logout()}
                        className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        Se déconnecter
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
