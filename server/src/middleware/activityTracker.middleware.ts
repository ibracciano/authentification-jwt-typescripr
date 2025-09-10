import { Request, Response, NextFunction } from "express";
import TokenModel from "../models/token.model";

export const trackActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      // Mettre à jour la dernière activité pour cette session
      await TokenModel.findOneAndUpdate(
        { token: refreshToken, type: "refresh", blacklisted: false },
        { lastActivity: new Date() }
      );
    }
  } catch (error) {
    console.error("Error tracking activity:", error);
    // Ne pas bloquer la requête en cas d'erreur
  }

  next();
};

// Utilisation dans app.ts
