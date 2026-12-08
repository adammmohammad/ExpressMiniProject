import { z } from "zod";
import { PurchaseStatus } from "@/types/purchaseStatus.js";

export const createPurchaseSchema = z.object({
  supplierId: z.coerce.number().int().positive(),
  warehouseId: z.coerce.number().int().positive(),
  purchaseDate: z.iso.date(),
  items: z.array(
    z.object({
      productId: z.coerce.number().int().positive(),
      quantity: z.coerce.number().int().positive(),
      unitCost: z.coerce.number().nonnegative(),
    }),
  ).min(1, "At least one item is required"),
});

export const purchaseQuerySchema = z.object({
  status: z.enum(PurchaseStatus).optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
});

export const updatePurchaseStatusSchema = z.object({
  status: z.enum([
    PurchaseStatus.received,
    PurchaseStatus.cancelled,
  ]),
});