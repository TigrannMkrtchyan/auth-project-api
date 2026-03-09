import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { config } from "./constants/env";
import logger from "./logger";
import { connectDatabase } from "./database";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import mfaRoutes from "./routes/mfa.routes";


const app = express();
app.use(helmet());
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(morgan(config.morganFormat));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/mfa", mfaRoutes);

const start = async () => {
  await connectDatabase();
  app.listen(config.port, () => {
    logger.info(`Server running on port ${config.port}`);
  });
}

start();
