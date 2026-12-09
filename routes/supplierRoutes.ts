import { Router } from "express";
import { asyncHandler } from "@/utils/asyncHandler.js";
import { authenticate } from "@/middleware/auth.js";
import { authorize } from "@/middleware/authorize.js";
import { Role } from "@/types/role.js";
import * as supplierController from "@/controllers/supplier.controller.js";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize(Role.ADMIN, Role.MANAGER),
  asyncHandler(supplierController.listSuppliers),
);
router.patch(
  "/:supplierId",
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(supplierController.updateSupplier),
);

export default router;
