import { type Request, type Response } from "express";
import { db } from "@/config/database.js";
import { userIdSchema } from "@/schemas/id.schema.js";

export const listUsers = async (req: Request, res: Response) => {
  const result = await db.query(
    `SELECT user_id, name, email, role, warehouse_id
       FROM users
       ORDER BY user_id`,
  );

  return res.status(200).json({ users: result.rows });
};

export const getUserById = async (req: Request, res: Response) => {
  const userId = userIdSchema.parse(req.params.userId);

  const result = await db.query(
    `SELECT user_id, name, email, role
       FROM users
       WHERE user_id = $1`,
    [userId],
  );

  const user = result.rows[0];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.status(200).json({ user });
};

export const deleteUser = async (req: Request, res: Response) => {
  const userId = userIdSchema.parse(req.params.userId);

  const result = await db.query(
    `DELETE FROM users
       WHERE user_id = $1
       RETURNING user_id, name, email, role`,
    [userId],
  );

  const user = result.rows[0];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.status(200).json({ message: "User deleted", user });
};
