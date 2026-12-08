import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

export function authenticate(req: Request, res: Response, next: NextFunction) {
const token = req.cookies?.accessToken;
  if (!token) {
    return res.status(401).json({ error: "Please log in" });
  }
  try {
    const secret = process.env.ACCESS_TOKEN_SECRET!;
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (typeof payload === "string") throw new Error("Invalid token");

    const userId = Number(payload.userId);
    const role = payload.role;
    req.userId = userId;
    req.role = role;
    next();
  } catch (error) {
    res.status(401).json({ error: "Please log in" });
  }
}
