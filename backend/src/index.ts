import express from "express";
import "dotenv/config";
import cors from "cors";
import { APP_ORIGIN, NODE_ENV, PORT } from "./constants/env.js";
import { connectToDb } from "./config/db.js";
import errorHandler from "./middlewares/errorHandler.js";
import catchError from "./utils/catchError.js";
import notFound from "./middlewares/notFound.js";
import authRoutes from "./routes/auth.route.js";
import cookieParser from "cookie-parser";
import authenticate from "./middlewares/authenticate.js";
import taskRoutes from "./routes/task.route.js";
import userRoutes from "./routes/user.route.js";
import adminRoutes from "./routes/admin.route.js";

const app = express();

// setting package middlewares
app.use(express.json());
app.use(express.urlencoded());
app.use(cookieParser());
app.use(
  cors({
    origin: APP_ORIGIN,
    credentials: true,
  })
);

app.get("/api/v1/health", (req, res) => {
  // throw new Error("This is a test error"); // for testing error handler
  return res.status(200).json({ message: "healthy" });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/task", authenticate, taskRoutes);
// app.use("/api/v1/task", taskRoutes);
app.use("/api/v1/user", authenticate, userRoutes);
app.use("/api/v1/admin", authenticate, adminRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, async () => {
  await connectToDb();

  console.log(`Server is listening on port ${PORT} in ${NODE_ENV} environment`);
});
