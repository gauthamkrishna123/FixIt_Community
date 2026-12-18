import express from "express";
import { getMyNotifications } from "../controllers/notificationController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getMyNotifications);

export default router;