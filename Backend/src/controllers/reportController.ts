import type { Request, Response } from "express";
import Report from "../models/Report.js";
import mongoose from "mongoose";
import Department from "../models/Department.js";
import User from "../models/user.js";
import { createNotification } from "../services/notificationService.js";
import { sendEmail } from "../services/emailService.js";

export const createReport = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { title, description, category, location } = req.body;

    // Validate required fields
    console.log("Request body:", req.body);
    if (
      !title?.trim() ||
      !description?.trim() ||
      !category ||
      !location?.address?.trim()
    ) {
      res.status(400).json({
        message: "Please provide title, description, category and location",
      });
      return;
    }
    if (!req.userId) {
      res.status(401).json({
        message: "user authentication required",
      });
      return;
    }
    // Create report
    const report = await Report.create({
      title: title.trim(),
      description: description.trim(),
      category,
      location,
      createdBy: req.userId,

      statusHistory: [
        {
          status: "pending",
          updatedBy: new mongoose.Types.ObjectId(req.userId),
          updatedAt: new Date(),
        },
      ],
    });

    res.status(201).json({
      message: "Report submitted successfully",
      report,
    });
    // Find all admin users
    const admins = await User.find({
      role: "admin",
    }).select("_id email name");

    // Send notification to every admin
for (const admin of admins) {

    // Database + Socket.IO notification
    await createNotification({
        recipient: admin._id,
        message: `A new issue has been reported: ${report.title}`,
        report: report._id,
        type: "new_report"
    });

    // Email notification
    await sendEmail({
        to: admin.email,
        subject: "New Issue Reported - Fix-It Community",
        message: `Hello ${admin.name},

A new issue has been reported in Fix-It Community.

Report Title: ${report.title}

Please log in to your admin dashboard to review and assign this report.

Thank you,
Fix-It Community Team`
    });
}
  } catch (error) {
    console.error("Create report error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getAllReports = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const reports = await Report.find()
      .populate("createdBy", "name email")
      .populate("assignedDepartment", "name")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Reports fetched successfully",
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("Get all reports error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getMyReports = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        message: "User authentication required",
      });
      return;
    }

    const reports = await Report.find({
      createdBy: req.userId,
    })
      .populate("assignedDepartment", "name")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Your reports fetched successfully",
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("Get my reports error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getReportById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { reportId } = req.params;

    // Validate report ID
    if (typeof reportId !== "string" || !mongoose.isValidObjectId(reportId)) {
      res.status(400).json({
        message: "Invalid report ID",
      });
      return;
    }

    // Find report
    const report = await Report.findById(reportId)
      .populate("createdBy", "name email")
      .populate("assignedDepartment", "name")
      .populate("assignedTo", "name email");

    if (!report) {
      res.status(404).json({
        message: "Report not found",
      });
      return;
    }

    // Check authentication
    if (!req.userId || !req.userRole) {
      res.status(401).json({
        message: "User authentication required",
      });
      return;
    }

    // Admin can view any report
    if (req.userRole === "admin") {
      res.status(200).json({
        message: "Report fetched successfully",
        report,
      });
      return;
    }

    // Citizen can view only their own reports
    if (
      req.userRole === "citizen" &&
      report.createdBy._id.toString() === req.userId
    ) {
      res.status(200).json({
        message: "Report fetched successfully",
        report,
      });
      return;
    }

    // Staff can view only reports assigned to them
    if (
      req.userRole === "staff" &&
      report.assignedTo?.toString() === req.userId
    ) {
      res.status(200).json({
        message: "Report fetched successfully",
        report,
      });
      return;
    }

    res.status(403).json({
      message: "You are not authorized to view this report",
    });
  } catch (error) {
    console.error("Get report by ID error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const assignReport = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { reportId } = req.params;
    const { assignedDepartment, assignedTo } = req.body;

    // 1. Validate report ID
    if (typeof reportId !== "string" || !mongoose.isValidObjectId(reportId)) {
      res.status(400).json({
        message: "Invalid report ID",
      });
      return;
    }

    // 2. Validate department and staff IDs
    if (
      typeof assignedDepartment !== "string" ||
      typeof assignedTo !== "string" ||
      !mongoose.isValidObjectId(assignedDepartment) ||
      !mongoose.isValidObjectId(assignedTo)
    ) {
      res.status(400).json({
        message: "Valid department ID and staff ID are required",
      });
      return;
    }

    // 3. Check whether report exists
    const report = await Report.findById(reportId);

    if (!report) {
      res.status(404).json({
        message: "Report not found",
      });
      return;
    }

    // 4. Check whether department exists
    const department = await Department.findById(assignedDepartment);

    if (!department) {
      res.status(404).json({
        message: "Department not found",
      });
      return;
    }

    // 5. Check whether staff belongs to this department
    const staff = await User.findOne({
      _id: assignedTo,
      role: "staff",
      department: assignedDepartment,
    });

    if (!staff) {
      res.status(400).json({
        message: "Staff member does not belong to this department",
      });
      return;
    }

    // 6. Assign department and staff
    // Update current assignment
    report.assignedDepartment = department._id;
    report.assignedTo = staff._id;
    report.status = "assigned";

    // Store assignment history
    if (!req.userId) {
      res.status(401).json({
        message: "User authentication required",
      });
      return;
    }
    report.statusHistory.push({
      status: "assigned",
      updatedBy: new mongoose.Types.ObjectId(req.userId),
      updatedAt: new Date(),
    });
    report.assignmentHistory.push({
      department: department._id,
      staff: staff._id,
      assignedBy: new mongoose.Types.ObjectId(req.userId),
      assignedAt: new Date(),
    });

    await report.save();
    // Notify assigned staff
    await createNotification({
      recipient: staff._id,
      message: `A new report has been assigned to you: ${report.title}`,
      report: report._id,
      type: "report_assigned",
    });
    // 7. Return updated report with populated details
    const updatedReport = await Report.findById(report._id)
      .populate("createdBy", "name email")
      .populate("assignedDepartment", "name")
      .populate("assignedTo", "name email");

    res.status(200).json({
      message: "Report assigned successfully",
      report: updatedReport,
    });
  } catch (error) {
    console.error("Assign report error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};
export const getAssignedReports = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // Check authenticated user
    if (!req.userId) {
      res.status(401).json({
        message: "User authentication required",
      });
      return;
    }

    // Find reports assigned to logged-in staff
    const reports = await Report.find({
      assignedTo: req.userId,
    })
      .populate("createdBy", "name email")
      .populate("assignedDepartment", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Assigned reports fetched successfully",
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("Get assigned reports error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateReportStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { reportId } = req.params;
    const { status } = req.body;

    // Validate report ID
    if (typeof reportId !== "string" || !mongoose.isValidObjectId(reportId)) {
      res.status(400).json({
        message: "Invalid report ID",
      });
      return;
    }

    // Validate status
    if (!["in_progress", "resolved"].includes(status)) {
      res.status(400).json({
        message: "Invalid status",
      });
      return;
    }

    // Check authenticated staff
    if (!req.userId) {
      res.status(401).json({
        message: "User authentication required",
      });
      return;
    }

    // Find report assigned to this staff member
    const report = await Report.findOne({
      _id: reportId,
      assignedTo: req.userId,
    });

    if (!report) {
      res.status(404).json({
        message: "Report not found or not assigned to you",
      });
      return;
    }

    // Update status
    report.status = status;

    report.statusHistory.push({
      status,
      updatedBy: new mongoose.Types.ObjectId(req.userId),
      updatedAt: new Date(),
    });

    await report.save();
    // Notify the citizen who created the report
    await createNotification({
      recipient: report.createdBy,
      message: `Your report "${report.title}" status has been updated to ${status.replace("_", " ")}.`,
      report: report._id,
      type: status === "resolved" ? "report_resolved" : "status_updated",
    });
    res.status(200).json({
      message: "Report status updated successfully",
      report: {
        _id: report._id,
        title: report.title,
        status: report.status,
      },
    });
  } catch (error) {
    console.error("Update report status error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};
export const getReportStatusHistory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { reportId } = req.params;

    if (typeof reportId !== "string" || !mongoose.isValidObjectId(reportId)) {
      res.status(400).json({
        message: "Invalid report ID",
      });
      return;
    }

    if (!req.userId || !req.userRole) {
      res.status(401).json({
        message: "User authentication required",
      });
      return;
    }

    const report = await Report.findById(reportId).populate(
      "statusHistory.updatedBy",
      "name email",
    );

    if (!report) {
      res.status(404).json({
        message: "Report not found",
      });
      return;
    }

    // Admin can view any report
    if (req.userRole === "admin") {
      res.status(200).json({
        message: "Status history fetched successfully",
        statusHistory: report.statusHistory,
      });
      return;
    }

    // Citizen can view their own report history
    if (
      req.userRole === "citizen" &&
      report.createdBy.toString() === req.userId
    ) {
      res.status(200).json({
        message: "Status history fetched successfully",
        statusHistory: report.statusHistory,
      });
      return;
    }

    // Assigned staff can view report history
    if (
      req.userRole === "staff" &&
      report.assignedTo?.toString() === req.userId
    ) {
      res.status(200).json({
        message: "Status history fetched successfully",
        statusHistory: report.statusHistory,
      });
      return;
    }

    res.status(403).json({
      message: "You are not authorized to view this status history",
    });
  } catch (error) {
    console.error("Get report status history error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};
export const toggleReportUpvote = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { reportId } = req.params;

    if (typeof reportId !== "string" || !mongoose.isValidObjectId(reportId)) {
      res.status(400).json({
        message: "Invalid report ID",
      });
      return;
    }

    if (!req.userId) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const report = await Report.findById(reportId);

    if (!report) {
      res.status(404).json({
        message: "Report not found",
      });
      return;
    }

    const userObjectId = new mongoose.Types.ObjectId(req.userId);

    const alreadyUpvoted = report.upvotes.some(
      (id) => id.toString() === req.userId,
    );

    if (alreadyUpvoted) {
      report.upvotes = report.upvotes.filter(
        (id) => id.toString() !== req.userId,
      );

      await report.save();

      res.status(200).json({
        message: "Upvote removed successfully",
        upvoteCount: report.upvotes.length,
        hasUpvoted: false,
      });

      return;
    }

    report.upvotes.push(userObjectId);

    await report.save();

    res.status(200).json({
      message: "Report upvoted successfully",
      upvoteCount: report.upvotes.length,
      hasUpvoted: true,
    });
  } catch (error) {
    console.error("Toggle upvote error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};
export const getReportUpvoteCount = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { reportId } = req.params;

    // Validate report ID
    if (typeof reportId !== "string" || !mongoose.isValidObjectId(reportId)) {
      res.status(400).json({
        message: "Invalid report ID",
      });
      return;
    }

    // Check authentication
    if (!req.userId) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    // Find report
    const report = await Report.findById(reportId).select("upvotes");

    if (!report) {
      res.status(404).json({
        message: "Report not found",
      });
      return;
    }

    // Check whether current user has upvoted
    const hasUpvoted = report.upvotes.some(
      (id) => id.toString() === req.userId,
    );

    res.status(200).json({
      message: "Upvote count fetched successfully",
      reportId,
      upvoteCount: report.upvotes.length,
      hasUpvoted,
    });
  } catch (error) {
    console.error("Get upvote count error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};
