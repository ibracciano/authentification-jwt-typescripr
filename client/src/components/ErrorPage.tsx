import React from "react";
import { useRouteError, isRouteErrorResponse, Link } from "react-router-dom";

const ErrorPage: React.FC = () => {
  const error = useRouteError();

  let errorMessage: string;
  let errorStatus: number | undefined;

  if (isRouteErrorResponse(error)) {
    errorMessage =
      error.statusText || error.data?.message || "Une erreur est survenue";
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === "string") {
    errorMessage = error;
  } else {
    errorMessage = "Une erreur inconnue est survenue";
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="bg-white p-8 rounded-lg shadow-md">
          {errorStatus && (
            <h1 className="text-9xl font-bold text-blue-600 mb-4">
              {errorStatus}
            </h1>
          )}

          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Oops! Une erreur s'est produite
          </h2>

          <p className="text-gray-600 mb-6">{errorMessage}</p>

          <div className="space-y-3">
            <Link
              to="/"
              className="block w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              Retour à l'accueil
            </Link>

            <Link
              to="/login"
              className="block w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition-colors"
            >
              Page de connexion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
