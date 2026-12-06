import type { Request, Response, NextFunction } from "express";
import type { Role } from "@/types/role.js";

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.role) {
      return res.status(401).json({ error: "Please log in" });
    }

    if (!allowedRoles.includes(req.role)) {
      return res
        .status(403)
        .json({ error: "You do not have permission to do this" });
    }

    next();
  };
}
