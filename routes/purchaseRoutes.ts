
import { Router } from "express";
import { asyncHandler } from "@/utils/asyncHandler.js";
import * as purchaseController from "@/controllers/purchase.controller.js";
import { authenticate } from "@/middleware/auth.js";

const router = Router();

router.get("/", authenticate, asyncHandler(purchaseController.getPurchases));
router.post("/", authenticate, asyncHandler(purchaseController.createPurchase));
router.patch(
  "/:purchaseId/status",
  authenticate,
  asyncHandler(purchaseController.updatePurchaseStatus),
);

export default router;
