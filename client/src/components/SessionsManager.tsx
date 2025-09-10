/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import { useAuthStore } from "../store/authStore";

const SessionsManager: React.FC = () => {
  const {
    sessions,
    sessionStats,
    fetchSessions,
    terminateSession,
    terminateAllOtherSessions,
    getSessionStats,
  } = useAuthStore();

  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState("active");

  const loadSessionsData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([fetchSessions(), getSessionStats()]);
    } catch (error) {
      console.error("Error loading sessions data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSessionsData();
  }, []);

  const handleTerminateSession = async (sessionId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir terminer cette session ?")) {
      setActionLoading(true);
      try {
        await terminateSession(sessionId);
      } catch (error) {
        console.error("Error terminating session:", error);
        alert("Erreur lors de la termination de la session");
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleTerminateAllOther = async () => {
    if (
      window.confirm(
        "Êtes-vous sûr de vouloir terminer toutes les autres sessions ? Vous resterez connecté sur cet appareil."
      )
    ) {
      setActionLoading(true);
      try {
        await terminateAllOtherSessions();
        alert("Toutes les autres sessions ont été terminées");
      } catch (error) {
        console.error("Error terminating other sessions:", error);
        alert("Erreur lors de la termination des sessions");
      } finally {
        setActionLoading(false);
      }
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

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60)
    );

    if (diffInMinutes < 1) return "À l'instant";
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`;
    if (diffInMinutes < 1440)
      return `Il y a ${Math.floor(diffInMinutes / 60)} h`;
    return `Il y a ${Math.floor(diffInMinutes / 1440)} j`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const activeSessions = sessions?.filter((session) => !session.isCurrent);
  const currentSession = sessions?.find((session) => session.isCurrent);

  //   console.log("activateSessions: ", activeSessions);

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Gestion des sessions
          </h1>
          <p className="text-gray-600 mt-2">
            Gérez vos sessions actives sur différents appareils
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Sessions totales
            </h3>
            <p className="text-3xl font-bold text-blue-600">
              {sessionStats?.totalSessions || 0}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Sessions actives
            </h3>
            <p className="text-3xl font-bold text-green-600">
              {sessionStats?.activeSessions || 0}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Sessions terminées
            </h3>
            <p className="text-3xl font-bold text-red-600">
              {sessionStats?.blacklistedSessions || 0}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                onClick={() => setSelectedTab("active")}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  selectedTab === "active"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Sessions actives ({activeSessions?.length})
              </button>
              <button
                onClick={() => setSelectedTab("current")}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  selectedTab === "current"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Session actuelle
              </button>
            </nav>
          </div>
        </div>

        {/* Current Session */}
        {selectedTab === "current" && currentSession && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Session actuelle
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Appareil</h4>
                <p className="text-lg text-gray-900">
                  {currentSession.os} - {currentSession.browser}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">
                  Adresse IP
                </h4>
                <p className="text-lg text-gray-900">
                  {currentSession.ipAddress || "Non disponible"}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">
                  Dernière activité
                </h4>
                <p className="text-lg text-gray-900">
                  {formatDate(currentSession.lastActivity)}
                  <span className="text-sm text-gray-500 ml-2">
                    ({getTimeAgo(currentSession.lastActivity)})
                  </span>
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">
                  Connecté depuis
                </h4>
                <p className="text-lg text-gray-900">
                  {formatDate(currentSession.createdAt)}
                </p>
              </div>
            </div>
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 text-sm">
                ✅ C'est votre session actuelle. Vous êtes actuellement connecté
                sur cet appareil.
              </p>
            </div>
          </div>
        )}

        {/* Active Sessions */}
        {selectedTab === "active" && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  Sessions actives ({activeSessions?.length})
                </h2>
                <div className="flex space-x-3">
                  <button
                    onClick={loadSessionsData}
                    disabled={actionLoading}
                    className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors text-sm disabled:opacity-50"
                  >
                    Actualiser
                  </button>
                  <button
                    onClick={handleTerminateAllOther}
                    disabled={actionLoading || activeSessions?.length === 0}
                    className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm disabled:opacity-50"
                  >
                    {actionLoading ? "Traitement..." : "Tout terminer"}
                  </button>
                </div>
              </div>
            </div>

            {activeSessions?.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  Aucune autre session active
                </p>
                <p className="text-gray-400 text-sm mt-2">
                  Vous êtes seulement connecté sur cet appareil.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {activeSessions &&
                  activeSessions.map((session) => (
                    <div
                      key={session._id}
                      className="px-6 py-4 hover:bg-gray-50"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="text-lg">
                              {session.plateform === "Mobile" && "📱"}
                              {session.plateform === "Tablet" && "💻"}
                              {session.plateform === "Desktop" && "🖥️"}
                            </span>
                            <h3 className="text-lg font-medium text-gray-900">
                              {session.plateform} - {session.browser}
                            </h3>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">IP:</span>{" "}
                              {session.ipAddress || "Non disponible"}
                            </div>
                            <div>
                              <span className="font-medium">
                                Dernière activité:
                              </span>{" "}
                              {getTimeAgo(session.lastActivity)}
                            </div>
                            <div>
                              <span className="font-medium">Connecté le:</span>{" "}
                              {formatDate(session.createdAt)}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleTerminateSession(session._id)}
                          disabled={actionLoading}
                          className="bg-red-100 text-red-700 px-3 py-1 rounded-md hover:bg-red-200 transition-colors text-sm disabled:opacity-50 ml-4"
                        >
                          Terminer
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Security Notice */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-6">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <strong>Conseil de sécurité:</strong> Terminez les sessions que
                vous ne reconnaissez pas ou sur les appareils que vous
                n'utilisez plus. Cela permet de protéger votre compte contre les
                accès non autorisés.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionsManager;
