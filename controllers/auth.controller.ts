import { RegisterRequest } from "@/dto/register_request.js";
import argon2 from "argon2";
import { db } from "@/config/database.js";
import { type Request, type Response } from "express";

export const register = async (req: Request, res: Response) => {
  const registerRequest = RegisterRequest.from(req.body);

  const passwordHash = await argon2.hash(registerRequest.password);

  await db.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)",
    [registerRequest.name, registerRequest.email, passwordHash],
  );

  res.status(200).json({ message: "Account created." });
};
