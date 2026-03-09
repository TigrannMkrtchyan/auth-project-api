import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { HttpStatus } from "../constants/httpStatus";
import { ErrorMessages } from "../constants/errorMessages";
import { config } from "../constants/env";

export interface AuthRequest extends Request {
  userId?: string;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.cookies?.accessToken;
  if (!token) {
    res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.accessTokenRequired });
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwt.accessSecret) as { userId: string };
    req.userId = payload.userId;
    next();
  } catch {
    res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.invalidOrExpiredToken });
  }
}
