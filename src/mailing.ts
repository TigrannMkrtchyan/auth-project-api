import nodemailer from "nodemailer";
import { config } from "./constants/env";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  auth: {
    user: config.mailServiceEmail,
    pass: config.mailServicePassword,
  },
});
