// import React from 'react'
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { lazy, Suspense } from "react";
// Lazy loading des composants
const LoginForm = lazy(() => import("./components/LoginForm"));
const RegisterForm = lazy(() => import("./components/RegisterForm"));
const ForgotPasswordForm = lazy(
  () => import("./components/ForgotPasswordForm")
);
const ResetPasswordForm = lazy(() => import("./components/ResetPasswordForm"));
const VerifyEmailForm = lazy(() => import("./components/VerifyEmailForm"));
const Dashboard = lazy(() => import("./components/Dashboard"));
import ErrorPage from "./components/ErrorPage";
import LoadingSpinner from "./components/LoadingSpinner";
import ProtectedRoute from "./components/ProtectedRoute";
import SessionsManager from "./components/SessionsManager";

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<LoadingSpinner />}>
    <Component />
  </Suspense>
);

const App = () => {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <Navigate to="/login" replace />,
      errorElement: <ErrorPage />,
    },
    {
      path: "/login",
      element: withSuspense(LoginForm),
    },
    {
      path: "/register",
      element: withSuspense(RegisterForm),
    },
    {
      path: "/forgot-password",
      element: withSuspense(ForgotPasswordForm),
    },
    {
      path: "/reset-password",
      element: withSuspense(ResetPasswordForm),
    },
    {
      path: "/verify-email",
      element: withSuspense(VerifyEmailForm),
    },
    {
      path: "/dashboard",
      element: <ProtectedRoute>{withSuspense(Dashboard)}</ProtectedRoute>,
    },
    {
      path: "/sessions",
      element: <ProtectedRoute>{withSuspense(SessionsManager)}</ProtectedRoute>,
    },
    {
      path: "*",
      element: <ErrorPage />,
    },
  ]);
  return (
    <>
      <RouterProvider router={router} />
    </>
  );
};

export default App;
