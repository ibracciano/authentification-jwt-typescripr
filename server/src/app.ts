import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

// import authRouter from './routes/auth';
import authRouter from "./routes/auth.route";
// import userRoutes from './routes/users';
import { FRONTEND_URL, PORT } from "./utils/env";
import connectDB from "./config/database.config";
import userRouter from "./routes/user.route";
import sessionRouter from "./routes/session.route";
import { trackActivity } from "./middleware/activityTracker.middleware";

const app = express();

// Middleware
app.use(
  cors({
    origin: FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(trackActivity); // À placer après cookieParser

// Routes
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/sessions", sessionRouter);

app.get("/", async (req: Request, res: Response) => {
  res.status(200).json({
    message: "Bienvenue sur notre API",
  });
});

app.listen(PORT, async () => {
  await connectDB();
  console.log(`Serveur démarre au port ${PORT}`);
});
