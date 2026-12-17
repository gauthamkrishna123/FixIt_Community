import express from "express"


import { register,login } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

export default router;

//admin:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjFmNjk0ZjMzYzVhZmZiNjNkMjU3NWIiLCJpYXQiOjE3OTcyMjA4MDQsImV4cCI6MTc5NzgyNTYwNH0.2fC66I_rMWMXtAHeyP-zr7K8DKcVAm9_T77vUEUZews
//staff:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjIzYTVjMjVhZWY5Y2ZhNjlmM2Q0NWMiLCJpYXQiOjE3OTc0OTgzNzQsImV4cCI6MTc5ODEwMzE3NH0.vq_eytrF8An_2VnNTnja7Nsl8GvzPQ643CLT1HL2hFs
//citizen:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjFlYThlOGQwMTg0ZTg1ODhjOGVkZjgiLCJpYXQiOjE3OTc1MjI1MTEsImV4cCI6MTc5ODEyNzMxMX0.tJ5v0bguGrC3IQiozuDGWpK-BveMgyJysKr-fByGwuQ