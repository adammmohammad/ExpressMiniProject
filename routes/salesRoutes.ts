
import { Router } from "express";
import { asyncHandler } from "@/utils/asyncHandler.js";
import * as salesController from "@/controllers/sales.controller.js";
import { authenticate } from "@/middleware/auth.js";

const router = Router();

router.get("/", authenticate, asyncHandler(salesController.getSales));
router.post("/", authenticate, asyncHandler(salesController.createSale));
router.patch(
  "/:saleId/status",
  authenticate,
  asyncHandler(salesController.updateSaleStatus),
);

export default router;
