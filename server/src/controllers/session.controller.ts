import { Request, Response } from "express";
import mongoose from "mongoose";
import TokenModel from "../models/token.model";

// Get all active sessions for the authenticated user
export const getUserSessions = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        message: "User not authenticated",
        code: "UNAUTHENTICATED",
      });
    }

    const sessions = await TokenModel.find({
      userId: userId,
      type: "refresh",
      blacklisted: false,
      expires: { $gt: new Date() },
    })
      .select("-token") // Exclude the actual token for security
      .sort({ lastActivity: -1 });

    // Format sessions avec toutes les nouvelles informations
    const formattedSessions = sessions.map((session) => ({
      _id: session._id,
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      deviceType: session?.deviceInfo?.device,
      browser: session?.deviceInfo?.browser,
      os: session?.deviceInfo?.os,
      platform: session?.deviceInfo?.platform,
      location: session.location,
      lastActivity: session.lastActivity,
      createdAt: session.createdAt,
      expires: session.expires,
      isCurrent: req.cookies.refreshToken
        ? (session as any).token === req.cookies.refreshToken
        : false,
    }));

    res.json(formattedSessions);
  } catch (error) {
    console.error("Error fetching user sessions:", error);
    res.status(500).json({
      message: "Server error while fetching sessions",
      code: "SESSIONS_FETCH_ERROR",
    });
  }
};

// Terminate a specific session
export const terminateSession = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        message: "User not authenticated",
        code: "UNAUTHENTICATED",
      });
    }

    // Validate session ID format
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({
        message: "Invalid session ID format",
        code: "INVALID_SESSION_ID",
      });
    }

    const session = await TokenModel.findOne({
      _id: sessionId,
      userId: userId,
      type: "refresh",
    });

    if (!session) {
      return res.status(404).json({
        message: "Session not found",
        code: "SESSION_NOT_FOUND",
      });
    }

    // Check if trying to terminate current session
    const isCurrentSession = req.cookies.refreshTokenModel === session.token;

    if (isCurrentSession) {
      return res.status(400).json({
        message: "Cannot terminate current session. Use logout instead.",
        code: "CANNOT_TERMINATE_CURRENT",
      });
    }

    // Blacklist the session
    session.blacklisted = true;
    await session.save();

    res.json({
      message: "Session terminated successfully",
      code: "SESSION_TERMINATED",
    });
  } catch (error) {
    console.error("Error terminating session:", error);
    res.status(500).json({
      message: "Server error while terminating session",
      code: "SESSION_TERMINATION_ERROR",
    });
  }
};

// Terminate all sessions except current one
export const terminateAllOtherSessions = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?._id;
    const currentRefreshTokenModel = req.cookies.refreshTokenModel;

    if (!userId) {
      return res.status(401).json({
        message: "User not authenticated",
        code: "UNAUTHENTICATED",
      });
    }

    if (!currentRefreshTokenModel) {
      return res.status(400).json({
        message: "Current session TokenModel not found",
        code: "NO_CURRENT_SESSION",
      });
    }

    // Blacklist all sessions except the current one
    const result = await TokenModel.updateMany(
      {
        userId: userId,
        type: "refresh",
        blacklisted: false,
        TokenModel: { $ne: currentRefreshTokenModel },
      },
      { blacklisted: true }
    );

    res.json({
      message: `Terminated ${result.modifiedCount} other sessions`,
      terminatedCount: result.modifiedCount,
      code: "OTHER_SESSIONS_TERMINATED",
    });
  } catch (error) {
    console.error("Error terminating other sessions:", error);
    res.status(500).json({
      message: "Server error while terminating sessions",
      code: "SESSIONS_TERMINATION_ERROR",
    });
  }
};

// Get session statistics
export const getSessionStats = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        message: "User not authenticated",
        code: "UNAUTHENTICATED",
      });
    }

    const totalSessions = await TokenModel.countDocuments({
      userId: userId,
      type: "refresh",
    });

    const activeSessions = await TokenModel.countDocuments({
      userId: userId,
      type: "refresh",
      blacklisted: false,
      expires: { $gt: new Date() },
    });

    const blacklistedSessions = await TokenModel.countDocuments({
      userId: userId,
      type: "refresh",
      blacklisted: true,
    });

    // Get the earliest and latest session dates
    const earliestSession = await TokenModel.findOne({
      userId: userId,
      type: "refresh",
    }).sort({ createdAt: 1 });

    const latestSession = await TokenModel.findOne({
      userId: userId,
      type: "refresh",
    }).sort({ createdAt: -1 });

    res.json({
      totalSessions,
      activeSessions,
      blacklistedSessions,
      earliestSessionDate: earliestSession?.createdAt,
      latestSessionDate: latestSession?.createdAt,
    });
  } catch (error) {
    console.error("Error fetching session stats:", error);
    res.status(500).json({
      message: "Server error while fetching session statistics",
      code: "SESSION_STATS_ERROR",
    });
  }
};

// Update session activity
export const updateSessionActivity = async (req: Request, res: Response) => {
  try {
    const refreshTokenModel = req.cookies.refreshTokenModel;

    if (!refreshTokenModel) {
      return res.status(400).json({
        message: "Refresh TokenModel not found",
        code: "NO_REFRESH_TokenModel",
      });
    }

    const session = await TokenModel.findOne({
      TokenModel: refreshTokenModel,
      type: "refresh",
      blacklisted: false,
      expires: { $gt: new Date() },
    });

    if (session) {
      session.lastActivity = new Date();
      await session.save();
    }

    res.json({ message: "Session activity updated" });
  } catch (error) {
    console.error("Error updating session activity:", error);
    // Ne pas renvoyer d'erreur car ce n'est pas critique
    res.json({ message: "Activity update attempted" });
  }
};

// Utility functions for device detection
const detectDeviceType = (userAgent: string = ""): string => {
  if (/mobile/i.test(userAgent)) {
    return "Mobile";
  } else if (/tablet/i.test(userAgent)) {
    return "Tablet";
  } else if (/iPad/i.test(userAgent)) {
    return "Tablet";
  } else {
    return "Desktop";
  }
};

const detectBrowser = (userAgent: string = ""): string => {
  if (/chrome|chromium/i.test(userAgent)) {
    return "Chrome";
  } else if (/firefox|fxios/i.test(userAgent)) {
    return "Firefox";
  } else if (/safari/i.test(userAgent)) {
    return "Safari";
  } else if (/opr\//i.test(userAgent)) {
    return "Opera";
  } else if (/edg/i.test(userAgent)) {
    return "Edge";
  } else {
    return "Unknown";
  }
};

// Export all controllers
export default {
  getUserSessions,
  terminateSession,
  terminateAllOtherSessions,
  getSessionStats,
  updateSessionActivity,
};
