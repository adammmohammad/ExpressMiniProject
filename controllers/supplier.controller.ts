import { type Request, type Response } from "express";
import { db } from "@/config/database.js";
import { updateSupplierSchema } from "@/schemas/supplier.schema.js";

const SAFE_500 = { error: "Internal Server Error" };
const PG_UNIQUE_VIOLATION = "23505";

export const listSuppliers = async (req: Request, res: Response) => {
  try {
    const result = await db.query(
      `SELECT supplier_id, supplier_name, phone, email, address
         FROM suppliers
         ORDER BY supplier_id`,
    );
    return res.status(200).json({ suppliers: result.rows });
  } catch (error) {
    console.error("listSuppliers failed:", error);
    return res.status(500).json(SAFE_500);
  }
};

export const updateSupplier = async (req: Request, res: Response) => {
  const supplierId = Number(req.params.supplierId);
  if (!Number.isInteger(supplierId) || supplierId <= 0) {
    return res.status(400).json({ error: "Invalid supplier id" });
  }

  const parsed = updateSupplierSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Validation failed",
      details: parsed.error.issues.map((i) => i.message),
    });
  }
  const { supplier_name, phone, email, address } = parsed.data;

  try {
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
  } catch (error) {
    if ((error as { code?: string }).code === PG_UNIQUE_VIOLATION) {
      return res
        .status(409)
        .json({ error: "A supplier with this email already exists" });
    }
    console.error("updateSupplier failed:", error);
    return res.status(500).json(SAFE_500);
  }
};
