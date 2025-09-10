import express from "express";
import { authenticate } from "../middleware/auth.middleware";
import {
  getUserSessions,
  terminateSession,
  terminateAllOtherSessions,
  getSessionStats,
  updateSessionActivity,
} from "../controllers/session.controller";

const sessionRouter = express.Router();

// All routes require authentication
sessionRouter.use(authenticate);

// Get user's active sessions
sessionRouter.get("/", getUserSessions);

// Get session statistics
sessionRouter.get("/stats", getSessionStats);

// Terminate a specific session
sessionRouter.delete("/:sessionId", terminateSession);

// Terminate all other sessions (except current)
sessionRouter.delete("/", terminateAllOtherSessions);

// Update session activity (heartbeat)
sessionRouter.patch("/activity", updateSessionActivity);

export default sessionRouter;
