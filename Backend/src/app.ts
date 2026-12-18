

import express, { type Application } from "express";
import authRoutes from "./routs/authRout.js";
import userRoutes from "./routs/userRout.js";
import departmentRoutes from "./routs/departmentRoutes.js";
import reportRouts from "./routs/reportRouts.js";
import commentRoutes from "./routs/commentRoutes.js";
import notificationRoutes from "./routs/notificationRoutes.js";

const app:Application = express();

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/reports",reportRouts);
app.use("/api/comments", commentRoutes);
app.use("/api/notifications", notificationRoutes);
export default app;
