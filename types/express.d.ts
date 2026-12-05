import { Role } from "./role.ts";
declare global {
  namespace Express {
    interface Request {
      userId?: number;
      role?: Role;
    }
  }
}

export {};
