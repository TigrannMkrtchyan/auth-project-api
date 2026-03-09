import { Response } from "express";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import User from "../models/User";
import logger from "../logger";
import { HttpStatus } from "../constants/httpStatus";
import { ErrorMessages } from "../constants/errorMessages";
import { AuthRequest } from "../middleware/auth.middleware";
import { config } from "../constants/env";

export const setupMfa = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(HttpStatus.NOT_FOUND).json({ error: ErrorMessages.auth.userNotFound });
      return;
    }

    if (user.mfaEnabled) {
      res.status(HttpStatus.BAD_REQUEST).json({ error: ErrorMessages.mfa.alreadyEnabled });
      return;
    }

    const secret = speakeasy.generateSecret({ name: `${config.appName} (${user.email})` });
    user.mfaSecret = secret.base32;
    await user.save();

    const otpauthUrl = secret.otpauth_url!;
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    logger.info(`MFA setup initiated for: ${user.email}`);
    res.json({ qrCode: qrCodeDataUrl, secret: secret.base32 });
  } catch (error) {
    logger.error("MFA setup error", { error });
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.general.internalServerError });
  }
};

export const verifyMfa = async (req: AuthRequest, res: Response) => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(HttpStatus.NOT_FOUND).json({ error: ErrorMessages.auth.userNotFound });
      return;
    }

    if (!user.mfaSecret) {
      res.status(HttpStatus.BAD_REQUEST).json({ error: ErrorMessages.mfa.setupRequired });
      return;
    }

    const isValid = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: "base32",
      token,
    });

    if (!isValid) {
      res.status(HttpStatus.BAD_REQUEST).json({ error: ErrorMessages.auth.invalidCredentials });
      return;
    }

    user.mfaEnabled = true;
    await user.save();

    logger.info(`MFA enabled for: ${user.email}`);
    res.json({ message: "MFA enabled successfully" });
  } catch (error) {
    logger.error("MFA verify error", { error });
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.general.internalServerError });
  }
};

export const disableMfa = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(HttpStatus.NOT_FOUND).json({ error: ErrorMessages.auth.userNotFound });
      return;
    }

    user.mfaEnabled = false;
    user.mfaSecret = null;
    await user.save();

    logger.info(`MFA disabled for: ${user.email}`);
    res.json({ message: "MFA disabled successfully" });
  } catch (error) {
    logger.error("MFA disable error", { error });
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.general.internalServerError });
  }
};
