

import express, { type Application } from "express";
import authRoutes from "./routs/authRout.js";
import userRoutes from "./routs/userRout.js";
import departmentRoutes from "./routs/departmentRoutes.js";
import reportRouts from "./routs/reportRouts.js"
const app:Application = express();

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/reports",reportRouts)
export default app;
