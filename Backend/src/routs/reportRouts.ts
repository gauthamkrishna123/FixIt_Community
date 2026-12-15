
import express from "express";
import { createReport,getAllReports } from "../controllers/reportController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.post(
    "/",
    protect,
    allowRoles("citizen"),
    createReport
);
router.get(
    "/",
    protect,
    allowRoles("admin"),
    getAllReports
);

export default router;
