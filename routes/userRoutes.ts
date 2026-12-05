import { Router } from "express";
import { asyncHandler } from "@/utils/asyncHandler.js";
import { authenticate } from "@/middleware/auth.js";
import { authorize } from "@/middleware/authorize.js";
import { Role } from "@/types/role.js";
import { listUsers, getUserById } from "@/controllers/user.controller.js";

const router = Router();

router.get("/", authenticate, authorize(Role.ADMIN), asyncHandler(listUsers));
router.get(
  "/:userId",
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(getUserById),
);

export default router;