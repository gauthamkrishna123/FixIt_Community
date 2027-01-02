import express from "express";
import { getMyNotifications } from "../controllers/notificationController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { testEmail } from "../controllers/notificationController.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";
const router = express.Router();

router.get("/", protect, getMyNotifications);
//temporary
router.post("/test-email", protect, allowRoles("admin"), testEmail);
export default router;