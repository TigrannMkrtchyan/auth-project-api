import jwt from "jsonwebtoken";
import { Response } from "express"; 
import { config } from "../constants/env";
import { CookieConfig, JWT_CONSTANTS } from "../constants/config";

export const generateTokens = (userId: string) => {
    const accessToken = jwt.sign({ userId }, config.jwt.accessSecret, { expiresIn: JWT_CONSTANTS.accessExpiresIn });
    const refreshToken = jwt.sign({ userId }, config.jwt.refreshSecret, { expiresIn: JWT_CONSTANTS.refreshExpiresIn });
    return { accessToken, refreshToken };
};

export const setTokenCookies = (res: Response, accessToken: string, refreshToken: string) => {
    res.cookie("accessToken", accessToken, CookieConfig(JWT_CONSTANTS.accessExpiresInMs));
    res.cookie("refreshToken", refreshToken, CookieConfig(JWT_CONSTANTS.refreshExpiresInMs));
};
