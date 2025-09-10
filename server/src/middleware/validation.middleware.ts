import * as expressValidator from "express-validator";
import { Request, Response, NextFunction } from "express";

// Ensuite, utilisez les fonctions comme des propriétés de l'objet importé
const { body, validationResult } = expressValidator;

// Middleware pour gérer les erreurs de validation
export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  next();
};

// Règles de validation pour l'inscription
export const validateRegistration = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Entrer une bonne adresse email"),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Mot de passe doit être de six caractères minimum")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Le mot de passe doit contenir au moins une lettre minuscule, une lettre majuscule et un chiffre."
    ),

  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("First name must be between 2 and 50 characters"),

  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Last name must be between 2 and 50 characters"),

  handleValidationErrors,
];

// Règles de validation pour la connexion
export const validateLogin = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),

  body("password").notEmpty().withMessage("Password is required"),

  handleValidationErrors,
];

// Règles de validation pour la réinitialisation du mot de passe
export const validatePasswordReset = [
  body("token").notEmpty().withMessage("Reset token is required"),

  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Le mot de passe doit contenir au moins une lettre minuscule, une lettre majuscule et un chiffre"
    ),

  handleValidationErrors,
];

// Règles de validation pour l'oubli de mot de passe
export const validateForgotPassword = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),

  handleValidationErrors,
];

// Règles de validation pour la vérification d'email
export const validateEmailVerification = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),

  body("code")
    .isLength({ min: 6, max: 6 })
    .withMessage("Verification code must be 6 characters long")
    .isNumeric()
    .withMessage("Verification code must contain only numbers"),

  handleValidationErrors,
];

// Règles de validation pour la mise à jour du profil
export const validateProfileUpdate = [
  body("firstName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("First name cannot be empty")
    .isLength({ min: 2, max: 50 })
    .withMessage("First name must be between 2 and 50 characters"),

  body("lastName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Last name cannot be empty")
    .isLength({ min: 2, max: 50 })
    .withMessage("Last name must be between 2 and 50 characters"),

  body("email")
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),

  handleValidationErrors,
];

// Règles de validation pour le changement de mot de passe
export const validateChangePassword = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),

  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters long")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Le mot de passe doit contenir au moins une lettre minuscule, une lettre majuscule et un chiffre"
    )
    .custom((value, { req }) => {
      if (value === req.body.currentPassword) {
        throw new Error("New password must be different from current password");
      }
      return true;
    }),

  body("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error("Password confirmation does not match new password");
    }
    return true;
  }),

  handleValidationErrors,
];

// Validation générique pour les IDs MongoDB
export const validateMongoId = [
  body("id").optional().isMongoId().withMessage("Invalid ID format"),

  handleValidationErrors,
];

// Middleware pour valider les paramètres de requête
export const validateQueryParams = [
  body("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  body("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

  handleValidationErrors,
];

// Fonction utilitaire pour valider dynamiquement
export const createValidator = (rules: any[]) => {
  return [...rules, handleValidationErrors];
};

// Export par défaut avec tous les validateurs
export default {
  handleValidationErrors,
  validateRegistration,
  validateLogin,
  validatePasswordReset,
  validateForgotPassword,
  validateEmailVerification,
  validateProfileUpdate,
  validateChangePassword,
  validateMongoId,
  validateQueryParams,
  createValidator,
};
