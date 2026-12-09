import { Router } from "express";
import { asyncHandler } from "@/utils/asyncHandler.js";
import { authenticate } from "@/middleware/auth.js";
import { authorize } from "@/middleware/authorize.js";
import { Role } from "@/types/role.js";
import * as userController from "@/controllers/user.controller.js";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(userController.listUsers),
);
router.get(
  "/:userId",
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(userController.getUserById),
);

router.delete(
  "/:userId",
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(userController.deleteUser),
);

export default router;
