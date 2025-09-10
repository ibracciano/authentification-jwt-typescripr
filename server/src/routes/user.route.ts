import express from "express";

import { getUserProfile } from "../controllers/user.controller";
import { authenticate } from "../middleware/auth.middleware";

const userRouter = express.Router();

// Get user profile
userRouter.get("/profile", authenticate, getUserProfile);

export default userRouter;
