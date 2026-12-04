import { RegisterRequest } from "@/dto/register_request.js";
import argon2 from "argon2";
import { db } from "@/config/database.js";
import { type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { LoginRequest } from "@/dto/login_request.js";  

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
        'SELECT user_id, name, email, password_hash FROM users WHERE email = $1',
        [loginRequest.email],
      );

    const user = result.rows[0];
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const match = await argon2.verify(user.password_hash, loginRequest.password);
    if (!match) {
        return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const secret = process.env.JWT_SECRET!;
    const token = jwt.sign({ userId: user.user_id }, secret, {
        expiresIn: '15m',
        algorithm: 'HS256'
    });
console.log(token)
    res.cookie('session', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000,
    });
    res.json({ user: { id: user.user_id, name: user.name, email: user.email } });

  }
export const logout = async (req: Request, res: Response) => {
    res.clearCookie('session');
    res.json({ message: 'Logged out.' });
}

    export const getMe = async (req: Request, res: Response) => {
    const result = await db.query(
        'SELECT user_id, name, email FROM users WHERE user_id = $1',
        [req.userId!],
    );

    res.json({ user: result.rows[0] });
    }