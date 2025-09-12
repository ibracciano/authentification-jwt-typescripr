import express from "express";

import { authenticate } from "../middleware/auth.middleware";

import {
  disableMfa,
  forgotPassword,
  login,
  logout,
  refreshToken,
  register,
  resetPassword,
  setupMfa,
  verifyEmail,
  verifyMfa,
} from "../controllers/auth.controller";
import {
  validateEmailVerification,
  validateForgotPassword,
  validateLogin,
  validatePasswordReset,
  validateRegistration,
} from "../middleware/validation.middleware";

const authRouter = express.Router();

authRouter.post("/register", validateRegistration, register);
authRouter.post("/verify-email", validateEmailVerification, verifyEmail);
authRouter.post("/login", validateLogin, login);
authRouter.post("/refresh-token", refreshToken);
authRouter.post("/logout", authenticate, logout);
authRouter.post("/forgot-password", validateForgotPassword, forgotPassword);
authRouter.post("/reset-password", validatePasswordReset, resetPassword);

// Routes pour le MFA
// L'utilisateur doit être connecté pour gérer son MFA
authRouter.post("/mfa/setup", authenticate, setupMfa);
authRouter.post("/mfa/verify", authenticate, verifyMfa);
authRouter.post("/mfa/disable", authenticate, disableMfa);

export default authRouter;
