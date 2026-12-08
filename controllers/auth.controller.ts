import { RegisterRequest } from "@/dto/register_request.js";
import argon2 from "argon2";
import { db } from "@/config/database.js";
import { type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { LoginRequest } from "@/dto/login_request.js";
import {generateTokens, setCookies } from "@/utils/tokens.js";

export const register = async (req: Request, res: Response) => {
  const registerRequest = RegisterRequest.from(req.body);

  const passwordHash = await argon2.hash(registerRequest.password);

  await db.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)",
    [registerRequest.name, registerRequest.email, passwordHash],
  );

  res.status(200).json({ message: "Account created." });
};


export const login = async (req: Request, res: Response) => {
  const loginRequest = LoginRequest.from(req.body);

  const result = await db.query(
    "SELECT user_id, name, email, password_hash, role FROM users WHERE email = $1",
    [loginRequest.email],
  );

  const user = result.rows[0];

  if (!user) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const match = await argon2.verify(
    user.password_hash,
    loginRequest.password,
  );

  if (!match) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  // Generate both access and refresh tokens
  const { accessToken, refreshToken } = generateTokens(
    user.user_id,
    user.role,
  );

  // Store both tokens in HTTP-only cookies
  setCookies(res, accessToken, refreshToken);

  res.json({
    user: {
      id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};


export const logout = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      const decoded = jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET!,
      ) as jwt.JwtPayload;
      await db.query(
        "INSERT INTO revoked_tokens (jti, expires_at) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [decoded.jti, new Date(decoded.exp! * 1000)],
      );
    }
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.json({ message: "Logged out successfully" });
  } catch (error) {
  console.error("Error in logout controller:", error);

  return res.status(500).json({
    message: "Server error",
    error: error instanceof Error ? error.message : "Unknown error",
  });
}
};
export const getMe = async (req: Request, res: Response) => {
  const result = await db.query(
    "SELECT user_id, name, email, role FROM users WHERE user_id = $1",
    [req.userId!],
  );

  res.json({ user: result.rows[0] });
};



export const refreshTokenHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "No refresh token provided",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET!,
      { algorithms: ["HS256"] },
    ) as jwt.JwtPayload;

    if (!decoded.jti || !decoded.userId || !decoded.role) {
      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    const revoked = await db.query(
      "SELECT 1 FROM revoked_tokens WHERE jti = $1",
      [decoded.jti],
    );

    if ((revoked.rowCount ?? 0) > 0) {
      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    const accessToken = jwt.sign(
      {
        userId: decoded.userId,
        jti: decoded.jti,
        role: decoded.role,
      },
      process.env.ACCESS_TOKEN_SECRET!,
      {
        expiresIn: "30m",
        algorithm: "HS256",
      },
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 60 * 1000,
    });

    return res.json({
      message: "Token refreshed successfully",
    });
  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.TokenExpiredError
    ) {
      return res.status(401).json({
        message: "Invalid or expired refresh token",
      });
    }

    console.error("Error in refreshToken controller:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

