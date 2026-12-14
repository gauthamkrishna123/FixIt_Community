

import express from "express";
import authRoutes from "./routs/authRout.js";
import userRoutes from "./routs/userRout.js";
import departmentRoutes from "./routs/departmentRoutes.js";

const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/departments", departmentRoutes);
export default app;
