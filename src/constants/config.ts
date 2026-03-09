import { config } from "./env";

export const RESET_TOKEN = {
  expiresMs: 60 * 60 * 1000, // 1 hour
} as const;

export const ACCOUNT_LOCK = {
  maxFailedAttempts: 3,
  lockDurationMs: 15 * 60 * 1000, // 15 minutes
} as const;

export const JWT_CONSTANTS = {
  accessExpiresIn: "15m",
  refreshExpiresIn: "7d",
  accessExpiresInMs: 15 * 60 * 1000,
  refreshExpiresInMs: 7 * 24 * 60 * 60 * 1000,
} as const;

export const NodeEnv = {
  development: "development",
  production: "production",
} as const;

export const CookieConfig = (maxAge: number) => ({
  httpOnly: true,
  secure: config.nodeEnv === NodeEnv.production,
  sameSite: "lax",
  maxAge,
} as const)
