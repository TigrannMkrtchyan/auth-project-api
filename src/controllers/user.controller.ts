import { Request, Response } from "express";
import User from "../models/User";
import logger from "../logger";
import { HttpStatus } from "../constants/httpStatus";
import { ErrorMessages } from "../constants/errorMessages";

export const getUsers = async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit as string) || 10));
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().select("-password").skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(),
    ]);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    logger.error("Get users error", { error });
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.general.internalServerError });
  }
};

