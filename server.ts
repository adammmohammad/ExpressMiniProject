import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";

import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import salesRoutes from "./routes/salesRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";

const app = express();
app.use(cookieParser());
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use("/api/auth", authRoutes);

app.use("/api/products", productRoutes);

app.use("/api/suppliers", supplierRoutes);

app.use("/api/users", userRoutes);

app.use("/api/sales", salesRoutes);

app.use("/api/purchases", purchaseRoutes);

app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Warehouse Inventory API" });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON",
    });
  }
  res.status(500).json({ message: "Internal Server Error", error: err });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
