import express from "express";

import {
  createComment,
  getReportComments,
} from "../controllers/commentController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Add comment to a report
router.post("/:reportId", protect, createComment);

// Get comments of a report
router.get("/:reportId", protect, getReportComments);

export default router;
