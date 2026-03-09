import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { HttpStatus } from "../constants/httpStatus";

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const messages = error.details.map((d) => d.message);
      res.status(HttpStatus.BAD_REQUEST).json({ error: messages });
      return;
    }
    next();
  };
}
