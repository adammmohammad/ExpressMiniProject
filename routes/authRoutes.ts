import { Router } from "express";
import { asyncHandler } from "@/utils/asyncHandler.js";
import * as authController from "@/controllers/auth.controller.js";

const router = Router();

router.post("/register", asyncHandler(authController.register));
// router.post("/login", asyncHandler(authController.login));
// router.post("/logout", asyncHandler(authController.logout));
// router.get("/me", asyncHandler(authController.getMe));

export default router;
