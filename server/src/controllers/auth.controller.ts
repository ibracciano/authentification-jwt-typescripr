import { Request, Response } from "express";
import speakeasy from "speakeasy";
import qrcode from "qrcode";

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
// import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/email';
import crypto from "crypto";
import UserModel from "../models/user.model";
import TokenModel from "../models/token.model";
import { sendPasswordResetEmail, sendVerificationEmail } from "../utils/email";
import { getClientInfo, getLocationFromIP } from "../utils/deviceDetector";

// Inscription
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Utilisateur existe déjà" });
    }

    // Générer un code de vérification
    const verificationCode = crypto.randomInt(100000, 999999).toString();

    // Créer l'utilisateur
    const user = new UserModel({
      email,
      password,
      firstName,
      lastName,
      verificationCode,
      verificationCodeExpires: Date.now() + 24 * 60 * 60 * 1000, // 24 heures
    });

    await user.save();

    // Envoyer l'email de vérification
    await sendVerificationEmail(email, verificationCode);

    res.status(201).json({
      message: "Connexion réussie. un code vous a été envoyé par email",
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

// Vérification d'email
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { email, code } = req.body;

    const user = await UserModel.findOne({
      email,
      verificationCode: code,
      verificationCodeExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Code invalide ou expiré" });
    }

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpires = undefined;
    await user.save();

    res.json({ message: "Email de vérification envoyé avec succès" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

// Connexion
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Trouver l'utilisateur
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ message: "Email ou mot de passe invalide" });
    }

    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res
        .status(400)
        .json({ message: "Email ou mot de passe invalide" });
    }

    // Vérifier si l'email est vérifié
    if (!user.isVerified) {
      return res.status(400).json({ message: "Merci de verifier votre email" });
    }

    // Capturer les informations de session
    const sessionInfo = getClientInfo(req);
    const location = await getLocationFromIP(sessionInfo.ipAddress);

    console.log("sessionInfo :", sessionInfo);
    console.log("location :", location);

    // Générer les tokens
    const accessToken = generateAccessToken({
      userId: user._id as string,
      email: user.email,
    });
    const refreshToken = generateRefreshToken({
      userId: user._id as string,
      email: user.email,
    });

    // Sauvegarder le refresh token dans la base de données
    const refreshTokenDoc = new TokenModel({
      userId: user._id,
      token: refreshToken,
      type: "refresh",
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
      userAgent: sessionInfo.userAgent,
      ipAddress: sessionInfo.ipAddress,
      deviceInfo: sessionInfo.deviceInfo,
      location,
      lastActivity: new Date(),
    });

    await refreshTokenDoc.save();

    // Envoyer les tokens dans les cookies et la réponse
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
    });

    res.json({
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Rafraîchissement du token
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token est requis" });
    }

    // Vérifier si le token est blacklisté
    const tokenDoc = await TokenModel.findOne({
      token: refreshToken,
      type: "refresh",
    });
    if (!tokenDoc || tokenDoc.blacklisted) {
      return res.status(401).json({ message: "Refresh token invalide" });
    }

    // Vérifier le token JWT
    const decoded = verifyRefreshToken(refreshToken);

    // Mettre à jour la dernière activité
    tokenDoc.lastActivity = new Date();
    await tokenDoc.save();

    // Générer un nouveau access token
    const accessToken = generateAccessToken({
      userId: decoded.userId,
      email: decoded.email,
    });

    res.json({ accessToken });
  } catch (error) {
    res.status(401).json({ message: "Refresh token invalide" });
  }
};

// Déconnexion
export const logout = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      // Blacklister le refresh token
      await TokenModel.findOneAndUpdate(
        { token: refreshToken, type: "refresh" },
        { blacklisted: true }
      );
    }

    // Supprimer le cookie
    res.clearCookie("refreshToken");

    res.json({ message: "Déconnexion réussie" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

// Demande de réinitialisation de mot de passe
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Générer un token de réinitialisation
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpires = Date.now() + 60 * 60 * 1000; // 1 heure

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(resetTokenExpires);
    await user.save();

    // Envoyer l'email de réinitialisation
    await sendPasswordResetEmail(email, resetToken);

    res.json({ message: "Email de réinitialisation envoyé" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

// Réinitialisation du mot de passe
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    const user = await UserModel.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "token invalide ou expiré" });
    }

    // Mettre à jour le mot de passe
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Mot de passe changé avec succès" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

// Activer l'authentification à deux facteurs (2FA/MFA)

// src/controllers/auth.controller.ts

/**
 * Étape 1 : Enrôlement - Génère un secret et un QR Code
 * L'utilisateur doit être déjà authentifié (via son mot de passe) pour activer le MFA.
 */
export const setupMfa = async (req: Request, res: Response) => {
  try {
    // Récupère l'ID de l'utilisateur depuis le token JWT (ou la session)
    const userId = req.user.id; // Supposant que votre middleware d'auth attache l'utilisateur à `req`

    // Génère un nouveau secret pour l'utilisateur
    // `name` est le nom de votre application qui apparaîtra dans l'app d'authentification
    const secret = speakeasy.generateSecret({
      name: `TerraOhada (${req.user.email})`,
    });

    // Sauvegarde temporairement le secret dans la base de données
    // `ascii` est important car c'est ce que `verify` attendra
    await UserModel.findByIdAndUpdate(userId, { mfaSecret: secret.ascii });

    // Génère un QR Code que l'utilisateur scannera
    qrcode.toDataURL(secret.otpauth_url!, (err, data_url) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Erreur lors de la génération du QR Code" });
      }
      // Envoie l'URL du QR Code au frontend pour qu'il puisse l'afficher
      res.status(200).json({ qrCodeUrl: data_url });
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

/**
 * Étape 2 : Vérification - Valide un token fourni par l'utilisateur
 * Utilisé à la fois pour la confirmation de l'enrôlement et pour les connexions futures.
 */
export const verifyMfa = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    const userId = req.user.id;

    const user = await UserModel.findById(userId);

    if (!user || !user.mfaSecret) {
      return res
        .status(400)
        .json({ message: "Le MFA n'est pas activé pour cet utilisateur." });
    }

    // Vérifie le token fourni par l'utilisateur
    const isVerified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: "ascii",
      token: token,
      window: 1, // Permet une tolérance de 1 pas de temps (30s) en avant ou en arrière
    });

    if (!isVerified) {
      return res.status(400).json({ message: "Token invalide." });
    }

    // Si c'est la première vérification, on active définitivement le MFA
    if (!user.isMfaEnabled) {
      await UserModel.findByIdAndUpdate(userId, { isMfaEnabled: true });
    }

    // À ce stade, l'utilisateur est complètement authentifié.
    // Vous pouvez générer un nouveau JWT final ici si nécessaire.
    res.status(200).json({ message: "Authentification réussie." });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

/**
 * Étape 3 : Désactivation - Permet à l'utilisateur de désactiver le MFA
 */
export const disableMfa = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;

    // Supprime le secret et désactive le MFA
    await UserModel.findByIdAndUpdate(userId, {
      isMfaEnabled: false,
      mfaSecret: "",
    });

    res.status(200).json({ message: "Le MFA a été désactivé avec succès." });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};
