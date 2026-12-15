import express from "express"


import { register,login } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

export default router;

//admin:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjFmNjk0ZjMzYzVhZmZiNjNkMjU3NWIiLCJpYXQiOjE3OTcyMjA4MDQsImV4cCI6MTc5NzgyNTYwNH0.2fC66I_rMWMXtAHeyP-zr7K8DKcVAm9_T77vUEUZews