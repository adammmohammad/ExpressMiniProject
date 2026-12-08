import { z } from "zod";
import { SalesStatus } from "@/types/salesStatus.js";

export const createSaleSchema = z.object({
  warehouseId: z.coerce.number().int().positive(),
  customerName: z.string().trim().min(1, "Customer name is required"),
  saleDate: z.iso.date(),
  items: z.array(
    z.object({
      productId: z.coerce.number().int().positive(),
      quantity: z.coerce.number().int().positive(),
      unitPrice: z.coerce.number().nonnegative(),
    }),
  ).min(1, "At least one item is required"),
});

export const salesQuerySchema = z.object({
  status: z.enum(SalesStatus).optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
});

export const updateSaleStatusSchema = z.object({
  status: z.enum([
    SalesStatus.completed,
    SalesStatus.cancelled,
  ]),
});