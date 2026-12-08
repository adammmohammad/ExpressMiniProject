
import { type Request, type Response } from "express";
import { db } from "@/config/database.js";

import {
  createSaleSchema,
  salesQuerySchema,
  updateSaleStatusSchema,
} from "@/schemas/sales.schema.js";

import { userIdSchema } from "@/schemas/id.schema.js";
import { SalesStatus } from "@/types/salesStatus.js";

export const getSales = async (req: Request, res: Response) => {
  const { status, warehouseId } = salesQuerySchema.parse(req.query);

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (status) {
    values.push(status);
    conditions.push(`so.status = $${values.length}`);
  }

  if (warehouseId) {
    values.push(warehouseId);
    conditions.push(`so.warehouse_id = $${values.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const result = await db.query(
    `
    SELECT
      so.sale_id,
      so.sale_date,
      so.status,
      so.customer_name,
      so.warehouse_id,
      w.warehouse_name,
      COALESCE(
        json_agg(
          json_build_object(
            'productId', sd.product_id,
            'productName', p.product_name,
            'quantity', sd.quantity,
            'unitPrice', sd.unit_price
          )
        ) FILTER (WHERE sd.sale_detail_id IS NOT NULL),
        '[]'
      ) AS items
    FROM sales_orders so
    JOIN warehouses w ON so.warehouse_id = w.warehouse_id
    LEFT JOIN sales_details sd ON so.sale_id = sd.sale_id
    LEFT JOIN products p ON sd.product_id = p.product_id
    ${whereClause}
    GROUP BY so.sale_id, w.warehouse_name
    ORDER BY so.sale_date DESC
    `,
    values,
  );

  res.status(200).json({
    success: true,
    count: result.rows.length,
    sales: result.rows,
  });
};

export const createSale = async (req: Request, res: Response) => {
  const data = createSaleSchema.parse(req.body);

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const saleResult = await client.query(
      `
      INSERT INTO sales_orders
        (warehouse_id, customer_name, sale_date, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [
        data.warehouseId,
        data.customerName,
        data.saleDate,
        SalesStatus.pending,
      ],
    );

    const sale = saleResult.rows[0];

    for (const item of data.items) {
      await client.query(
        `
        INSERT INTO sales_details
          (sale_id, product_id, quantity, unit_price)
        VALUES ($1, $2, $3, $4)
        `,
        [
          sale.sale_id,
          item.productId,
          item.quantity,
          item.unitPrice,
        ],
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Sale created successfully.",
      sale,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateSaleStatus = async (
  req: Request,
  res: Response,
) => {
  const saleId = userIdSchema.parse(req.params.saleId);
  const { status } = updateSaleStatusSchema.parse(req.body);

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const saleResult = await client.query(
      `
      SELECT *
      FROM sales_orders
      WHERE sale_id = $1
      FOR UPDATE
      `,
      [saleId],
    );

    if (saleResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Sale not found.",
      });
    }

    const sale = saleResult.rows[0];

    if (sale.status !== SalesStatus.pending) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Only pending sales can be updated.",
      });
    }

    if (status === SalesStatus.completed) {
      const itemsResult = await client.query(
        `
        SELECT product_id, quantity
        FROM sales_details
        WHERE sale_id = $1
        ORDER BY product_id
        `,
        [saleId],
      );

      for (const item of itemsResult.rows) {
        const inventoryResult = await client.query(
          `
          SELECT inventory_id, quantity
          FROM inventory
          WHERE product_id = $1
            AND warehouse_id = $2
          FOR UPDATE
          `,
          [item.product_id, sale.warehouse_id],
        );

        if (
          inventoryResult.rows.length === 0 ||
          inventoryResult.rows[0].quantity < item.quantity
        ) {
          await client.query("ROLLBACK");

          return res.status(400).json({
            success: false,
            message: `Insufficient stock for product ID ${item.product_id}.`,
          });
        }

        await client.query(
          `
          UPDATE inventory
          SET quantity = quantity - $1
          WHERE product_id = $2
            AND warehouse_id = $3
          `,
          [
            item.quantity,
            item.product_id,
            sale.warehouse_id,
          ],
        );
      }
    }

    const updatedSale = await client.query(
      `
      UPDATE sales_orders
      SET status = $1
      WHERE sale_id = $2
      RETURNING *
      `,
      [status, saleId],
    );

    await client.query("COMMIT");

    res.status(200).json({
      success: true,
      message: "Sale status updated successfully.",
      sale: updatedSale.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
