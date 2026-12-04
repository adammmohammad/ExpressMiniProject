import { Router } from "express";
import { asyncHandler } from "@/utils/asyncHandler.js";
import * as taskController from "@/controllers/product.controller.js";
import { authenticate } from "@/middleware/auth.js";

const router = Router();

router.get("/", authenticate, asyncHandler(taskController.getProducts));

export default router;
