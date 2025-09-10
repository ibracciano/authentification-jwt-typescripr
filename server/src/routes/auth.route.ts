import express from "express";

import { authenticate } from "../middleware/auth.middleware";

import {
  forgotPassword,
  login,
  logout,
  refreshToken,
  register,
  resetPassword,
  verifyEmail,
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

export default authRouter;
