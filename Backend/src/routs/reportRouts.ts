import express from "express";
import {
  createReport,
  getAllReports,
  getMyReports,
  getReportById,
  assignReport,
  getAssignedReports,
  updateReportStatus,
  getReportStatusHistory,
  toggleReportUpvote,
  getReportUpvoteCount
} from "../controllers/reportController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.post("/", protect, allowRoles("citizen"), createReport);
router.get("/", protect, allowRoles("admin"), getAllReports);
router.get("/my", protect, allowRoles("citizen"), getMyReports);
router.get("/assigned", protect, allowRoles("staff"), getAssignedReports);
router.patch(
  "/:reportId/upvote",
  protect,
  allowRoles("citizen"),
  toggleReportUpvote,
);
router.get(
    "/:reportId/upvotes",
    protect,
    allowRoles("citizen"),
    getReportUpvoteCount
);
router.get("/:reportId/history", protect, getReportStatusHistory);
router.get("/:reportId", protect, getReportById);
router.patch("/:reportId/assign", protect, allowRoles("admin"), assignReport);
router.patch(
  "/:reportId/status",
  protect,
  allowRoles("staff"),
  updateReportStatus,
);

export default router;
