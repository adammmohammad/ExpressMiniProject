
import { randomUUID } from "crypto";
import jwt from "jsonwebtoken";
import type { Response } from "express";

export const generateTokens = (userId: string, role: string) => {
  const jti = randomUUID();

  const accessToken = jwt.sign(
    { userId, jti, role },
    process.env.ACCESS_TOKEN_SECRET!,
    {
      expiresIn: "30m",
      algorithm: "HS256",
    },
  );

  const refreshToken = jwt.sign(
    { userId, jti, role },
    process.env.REFRESH_TOKEN_SECRET!,
    {
      expiresIn: "7d",
      algorithm: "HS256",
    },
  );

  return { accessToken, refreshToken };
};

export const setCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string,
) => {
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};
