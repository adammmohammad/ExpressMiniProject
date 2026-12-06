import { type Request, type Response } from "express";
import { db } from "@/config/database.js";
import { updateSupplierSchema } from "@/schemas/supplier.schema.js";
import { userIdSchema } from "@/schemas/id.schema.js";

export const listSuppliers = async (req: Request, res: Response) => {
  const result = await db.query(
    `SELECT supplier_id, supplier_name, phone, email, address
         FROM suppliers
         ORDER BY supplier_id`,
  );
  return res.status(200).json({ suppliers: result.rows });
};

export const updateSupplier = async (req: Request, res: Response) => {
  const supplierId = userIdSchema.parse(req.params.supplierId);

  const parsed = updateSupplierSchema.parse(req.body);

  const { supplier_name, phone, email, address } = parsed;

  const result = await db.query(
    `UPDATE suppliers
          SET supplier_name = $2, phone = $3, email = $4, address = $5
        WHERE supplier_id = $1
        RETURNING supplier_id, supplier_name, phone, email, address`,
    [supplierId, supplier_name, phone, email ?? null, address ?? null],
  );

  const supplier = result.rows[0];
  if (!supplier) {
    return res.status(404).json({ error: "Supplier not found" });
  }
  return res.status(200).json({ supplier });
};
