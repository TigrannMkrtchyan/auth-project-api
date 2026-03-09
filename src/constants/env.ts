import dotenv from "dotenv";
import { NodeEnv } from "./config";

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || NodeEnv.development,
  clientUrl: process.env.CLIENT_URL as string,
  morganFormat: process.env.MORGAN_FORMAT as string,
  mailServiceEmail: process.env.MAIL_SERVICE_EMAIL as string,
  mailServicePassword: process.env.MAIL_SERVICE_PASSWORD as string,
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET as string,
    refreshSecret: process.env.JWT_REFRESH_SECRET as string,
  },
  appName: process.env.APP_NAME as string || "MyApp"
} as const;
