
import { type Request, type Response } from "express";
import { db } from "@/config/database.js";

import {
  createPurchaseSchema,
  purchaseQuerySchema,
  updatePurchaseStatusSchema,
} from "@/schemas/purchase.schema.js";

import { userIdSchema } from "@/schemas/id.schema.js";
import { PurchaseStatus } from "@/types/purchaseStatus.js";

export const getPurchases = async (req: Request, res: Response) => {
  const { status, warehouseId } = purchaseQuerySchema.parse(req.query);

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (status) {
    values.push(status);
    conditions.push(`po.status = $${values.length}`);
  }

  if (warehouseId) {
    values.push(warehouseId);
    conditions.push(`po.warehouse_id = $${values.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const result = await db.query(
    `
    SELECT
      po.purchase_id,
      po.purchase_date,
      po.status,
      po.supplier_id,
      s.supplier_name,
      po.warehouse_id,
      w.warehouse_name,
      COALESCE(
        json_agg(
          json_build_object(
            'productId', pd.product_id,
            'productName', p.product_name,
            'quantity', pd.quantity,
            'unitCost', pd.unit_cost
          )
        ) FILTER (WHERE pd.purchase_detail_id IS NOT NULL),
        '[]'
      ) AS items
    FROM purchase_orders po
    JOIN suppliers s ON po.supplier_id = s.supplier_id
    JOIN warehouses w ON po.warehouse_id = w.warehouse_id
    LEFT JOIN purchase_details pd ON po.purchase_id = pd.purchase_id
    LEFT JOIN products p ON pd.product_id = p.product_id
    ${whereClause}
    GROUP BY po.purchase_id, s.supplier_name, w.warehouse_name
    ORDER BY po.purchase_date DESC
    `,
    values,
  );

  res.status(200).json({
    success: true,
    count: result.rows.length,
    purchases: result.rows,
  });
};

export const createPurchase = async (req: Request, res: Response) => {
  const data = createPurchaseSchema.parse(req.body);

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const purchaseResult = await client.query(
      `
      INSERT INTO purchase_orders
        (supplier_id, warehouse_id, purchase_date, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [
        data.supplierId,
        data.warehouseId,
        data.purchaseDate,
        PurchaseStatus.pending,
      ],
    );

    const purchase = purchaseResult.rows[0];

    for (const item of data.items) {
      await client.query(
        `
        INSERT INTO purchase_details
          (purchase_id, product_id, quantity, unit_cost)
        VALUES ($1, $2, $3, $4)
        `,
        [
          purchase.purchase_id,
          item.productId,
          item.quantity,
          item.unitCost,
        ],
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Purchase created successfully.",
      purchase,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updatePurchaseStatus = async (
  req: Request,
  res: Response,
) => {
  const purchaseId = userIdSchema.parse(req.params.purchaseId);
  const { status } = updatePurchaseStatusSchema.parse(req.body);

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const purchaseResult = await client.query(
      `
      SELECT *
      FROM purchase_orders
      WHERE purchase_id = $1
      FOR UPDATE
      `,
      [purchaseId],
    );

    if (purchaseResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Purchase not found.",
      });
    }

    const purchase = purchaseResult.rows[0];

    if (purchase.status !== PurchaseStatus.pending) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Only pending purchases can be updated.",
      });
    }

    if (status === PurchaseStatus.received) {
      const itemsResult = await client.query(
        `
        SELECT product_id, quantity
        FROM purchase_details
        WHERE purchase_id = $1
        ORDER BY product_id
        `,
        [purchaseId],
      );

      for (const item of itemsResult.rows) {
        await client.query(
          `
          INSERT INTO inventory
            (product_id, warehouse_id, quantity)
          VALUES ($1, $2, $3)
          ON CONFLICT (product_id, warehouse_id)
          DO UPDATE SET
            quantity = inventory.quantity + EXCLUDED.quantity
          `,
          [
            item.product_id,
            purchase.warehouse_id,
            item.quantity,
          ],
        );
      }
    }

    const updatedPurchase = await client.query(
      `
      UPDATE purchase_orders
      SET status = $1
      WHERE purchase_id = $2
      RETURNING *
      `,
      [status, purchaseId],
    );

    await client.query("COMMIT");

    res.status(200).json({
      success: true,
      message: "Purchase status updated successfully.",
      purchase: updatedPurchase.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
