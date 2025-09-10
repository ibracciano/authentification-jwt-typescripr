import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import UserModel from "../models/user.model";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access token required",
        code: "TOKEN_REQUIRED",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Access token malformed",
        code: "TOKEN_MALFORMED",
      });
    }

    try {
      const decoded = verifyAccessToken(token);
      const user = await UserModel.findById(decoded.userId);

      if (!user) {
        return res.status(401).json({
          message: "User not found",
          code: "USER_NOT_FOUND",
        });
      }

      req.user = user;
      next();
    } catch (error: any) {
      console.error("Token verification error:", error.message);

      if (error.name === "TokenExpiredError") {
        return res.status(401).json({
          message: "Token expired",
          code: "TOKEN_EXPIRED",
        });
      }

      if (error.name === "JsonWebTokenError") {
        return res.status(401).json({
          message: "Invalid token",
          code: "INVALID_TOKEN",
        });
      }

      return res.status(401).json({
        message: "Token verification failed",
        code: "TOKEN_VERIFICATION_FAILED",
      });
    }
  } catch (error) {
    console.error("Authentication middleware error:", error);
    return res.status(500).json({
      message: "Internal server error during authentication",
      code: "AUTH_INTERNAL_ERROR",
    });
  }
};
