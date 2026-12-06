import { z } from "zod";

export const updateSupplierSchema = z.object({
  supplier_name: z.string().trim().min(1, "supplier_name is required"),
  phone: z.string().trim().min(1, "phone is required"),
  email: z.email("email must be a valid email address").nullish(),
  address: z.string().nullish(),
});
