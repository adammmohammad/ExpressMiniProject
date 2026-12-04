import "dotenv/config";
import cookieParser from 'cookie-parser';

import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
const app = express();
app.use(cookieParser());
app.use(express.json());

app.use("/auth", authRoutes);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.log("Error handler called");
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON",
    });
  }
  console.error(err);
  res.status(500).json({ message: "Internal Server Error", error: err });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});



// app.get(
//   "/api/v1/admin/users",
//   authenticate,
//   authorize("admin"),
//   auditMiddleware("users.list", "users"),
//   asyncHandler(async (req: Request, res: Response) => {
//     const result = await pool.query("SELECT * FROM users");
//     const channel = await getChannel();
//     channel.sendToQueue(
//       "email-queue",
//       Buffer.from(
//         JSON.stringify({
//           email: "dizc9503@gmail.com",
//         }),
//       ),
//       {
//         persistent: true,
//       },
//     );
//     return res.status(200).json(result.rows);
//   }),
// );
