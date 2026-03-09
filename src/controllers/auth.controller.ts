import { Request, Response } from "express";
import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import speakeasy from "speakeasy";
import User from "../models/User";
import logger from "../logger";
import { transporter } from "../mailing";
import { HttpStatus } from "../constants/httpStatus";
import { ErrorMessages } from "../constants/errorMessages";
import { config } from "../constants/env";
import { ACCOUNT_LOCK, RESET_TOKEN } from "../constants/config";
import { generateTokens, setTokenCookies } from "../helpers/auth";

export const signUp = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      res.status(HttpStatus.CONFLICT).json({ error: ErrorMessages.auth.emailInUse });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashedPassword, name });

    const { accessToken, refreshToken } = generateTokens(user.id);
    setTokenCookies(res, accessToken, refreshToken);
    logger.info(`User signed up: ${user.email}`);
    res.status(HttpStatus.CREATED).json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    logger.error("Sign up error", { error });
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.general.internalServerError });
  }
};

export const signIn = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.invalidCredentials });
      return;
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil >= new Date()) {
      logger.warn(`Login attempt on locked account: ${user.email}`);
      res.status(HttpStatus.FORBIDDEN).json({ error: ErrorMessages.auth.accountLocked });
      return;
    }

    // If lock has expired, reset the fields
    if (user.lockedUntil && user.lockedUntil <= new Date()) {
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      user.failedLoginAttempts += 1;

      if (user.failedLoginAttempts >= ACCOUNT_LOCK.maxFailedAttempts) {
        user.lockedUntil = new Date(Date.now() + ACCOUNT_LOCK.lockDurationMs);
        await user.save();
        logger.warn(`Account locked due to ${ACCOUNT_LOCK.maxFailedAttempts} failed attempts: ${user.email}`);
        res.status(HttpStatus.FORBIDDEN).json({ error: ErrorMessages.auth.accountLocked });
        return;
      }

      await user.save();
      res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.invalidCredentials });
      return;
    }

    // Check MFA if enabled
    if (user.mfaEnabled && user.mfaSecret) {
      const { mfaToken } = req.body;
      if (!mfaToken) {
        res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.mfa.tokenRequired, mfaRequired: true });
        return;
      }
      const isMfaValid = speakeasy.totp.verify({
        secret: user.mfaSecret,
        encoding: "base32",
        token: mfaToken,
      });
      if (!isMfaValid) {
        res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.invalidCredentials, mfaRequired: true });
        return;
      }
    }

    // Reset failed attempts on successful login
    if (user.failedLoginAttempts > 0) {
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
    }

    await user.save();
    const { accessToken, refreshToken } = generateTokens(user.id);
    setTokenCookies(res, accessToken, refreshToken);
    logger.info(`User signed in: ${user.email}`);
    res.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    logger.error("Sign in error", { error });
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.general.internalServerError });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      res.status(HttpStatus.BAD_REQUEST).json({ error: ErrorMessages.auth.refreshTokenRequired });
      return;
    }

    const payload = jwt.verify(refreshToken, config.jwt.refreshSecret) as { userId: string };
    const user = await User.findById(payload.userId);
    if (!user) {
      res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.userNotFound });
      return;
    }

    const tokens = generateTokens(user.id);
    setTokenCookies(res, tokens.accessToken, tokens.refreshToken);
    res.json({ message: "Tokens refreshed" });
  } catch (error) {
    res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.invalidRefreshToken });
  }
};

export const me = async (req: Request, res: Response) => {
  try {
    const token = req.cookies?.accessToken;
    if (!token) {
      res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.accessTokenRequired });
      return;
    }

    const payload = jwt.verify(token, config.jwt.accessSecret) as { userId: string };
    const user = await User.findById(payload.userId).select("-password");
    if (!user) {
      res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.userNotFound });
      return;
    }

    res.json({ user: { id: user.id, email: user.email, name: user.name, mfaEnabled: user.mfaEnabled } });
  } catch {
    res.status(HttpStatus.UNAUTHORIZED).json({ error: ErrorMessages.auth.invalidOrExpiredToken });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    // Always return success to prevent email enumeration
    if (!user) {
      res.json({ message: "If an account with that email exists, a password reset link has been sent" });
      return;
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN.expiresMs);
    await user.save();

    const resetUrl = `${config.clientUrl}/reset-password?token=${resetToken}`;

    await transporter.sendMail({
      from: config.mailServiceEmail,
      to: user.email,
      subject: "Password Reset Request",
      html: `
        <h2>Password Reset</h2>
        <p>You requested a password reset. Click the link below to reset your password:</p>
        <a href="${resetUrl}">${resetUrl}</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you did not request this, please ignore this email.</p>
      `,
    });

    logger.info(`Password reset email sent to: ${user.email}`);
    res.json({ message: "If an account with that email exists, a password reset link has been sent" });
  } catch (error) {
    logger.error("Forgot password error", { error });
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.general.internalServerError });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body;

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      res.status(HttpStatus.BAD_REQUEST).json({ error: ErrorMessages.auth.invalidOrExpiredResetToken });
      return;
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    await user.save();

    logger.info(`Password reset successful for: ${user.email}`);
    res.json({ message: "Password has been reset successfully" });
  } catch (error) {
    logger.error("Reset password error", { error });
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.general.internalServerError });
  }
};

export const logout = async (_req: Request, res: Response) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.json({ message: "Logged out" });
};
