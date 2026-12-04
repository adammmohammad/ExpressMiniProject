import { type Request, type Response } from "express";
import { db } from "@/config/database.js";
import { productQuerySchema } from "@/schemas/product.schema.js";

export const getProducts = async (req: Request, res: Response) => {
  const parsedQuery = productQuerySchema.parse(req.query);
  const { page, limit, categoryId, productId, lowStock } = parsedQuery;

  const where: string[] = [];
  const values: number[] = [];

  if (categoryId !== undefined) {
    values.push(categoryId);
    where.push(`p.category_id = $${values.length}`);
  }
  if (productId !== undefined) {
    values.push(productId);
    where.push(`p.product_id = $${values.length}`);
  }

  if (lowStock === "true") {
    where.push("i.quantity <= p.reorder_point");
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const sql = `
  SELECT
  p.category_id,
  p.product_id,
  w.warehouse_id,
  c.category_name,
  p.product_name,
  w.warehouse_name,
  p.unit_price,
  i.quantity,
  p.reorder_point,
  p.description
  FROM inventory i
  JOIN products p
    ON p.product_id = i.product_id
  JOIN categories c
    ON c.category_id = p.category_id
  JOIN warehouses w
  ON w.warehouse_id = i.warehouse_id
  ${whereSql}
  ORDER BY p.product_id ASC, w.warehouse_id ASC
  `;

  if (!page || !limit) {
    const result = await db.query(sql, values);

    return res.status(200).json({
      data: result.rows,
    });
  }

  const offset = (page - 1) * limit;

  const dataValues = [...values, limit, offset];

  const dataSql = `
  ${sql}
  LIMIT $${dataValues.length - 1}
  OFFSET $${dataValues.length}
  `;

  const countSql = `
  SELECT COUNT(*)
  FROM inventory i
  JOIN products p
  ON p.product_id = i.product_id
  ${whereSql}
  `;

  const [result, totalCount] = await Promise.all([
    db.query(dataSql, dataValues),
    db.query(countSql, values),
  ]);

  const total = parseInt(totalCount.rows[0].count, 10);

  return res.status(200).json({
    data: result.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};
