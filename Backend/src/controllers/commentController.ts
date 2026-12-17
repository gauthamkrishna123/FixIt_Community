import type { Request, Response } from "express";
import mongoose from "mongoose";

import Comment from "../models/Comment.js";
import Report from "../models/Report.js";


// CREATE COMMENT
export const createComment = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { reportId } = req.params;
        const { message } = req.body;

        // Validate report ID
        if (
            typeof reportId !== "string" ||
            !mongoose.isValidObjectId(reportId)
        ) {
            res.status(400).json({
                message: "Invalid report ID"
            });
            return;
        }

        // Validate message
        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            res.status(400).json({
                message: "Comment message is required"
            });
            return;
        }

        // Check authenticated user
        if (!req.userId || !req.userRole) {
            res.status(401).json({
                message: "Authentication required"
            });
            return;
        }

        // Find report
        const report = await Report.findById(reportId);

        if (!report) {
            res.status(404).json({
                message: "Report not found"
            });
            return;
        }

        // Authorization
        const isCitizenOwner =
            req.userRole === "citizen" &&
            report.createdBy.toString() === req.userId;

        const isAssignedStaff =
            req.userRole === "staff" &&
            report.assignedTo?.toString() === req.userId;

        const isAdmin = req.userRole === "admin";

        if (!isCitizenOwner && !isAssignedStaff && !isAdmin) {
            res.status(403).json({
                message: "You are not authorized to comment on this report"
            });
            return;
        }

        // Create comment
        const comment = await Comment.create({
            report: report._id,
            user: req.userId,
            message: message.trim()
        });

        const populatedComment = await Comment.findById(comment._id)
            .populate("user", "name email");

        res.status(201).json({
            message: "Comment added successfully",
            comment: populatedComment
        });

    } catch (error) {
        console.error("Create comment error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};


// GET COMMENTS
export const getReportComments = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { reportId } = req.params;

        if (
            typeof reportId !== "string" ||
            !mongoose.isValidObjectId(reportId)
        ) {
            res.status(400).json({
                message: "Invalid report ID"
            });
            return;
        }

        if (!req.userId || !req.userRole) {
            res.status(401).json({
                message: "Authentication required"
            });
            return;
        }

        const report = await Report.findById(reportId);

        if (!report) {
            res.status(404).json({
                message: "Report not found"
            });
            return;
        }

        const isCitizenOwner =
            req.userRole === "citizen" &&
            report.createdBy.toString() === req.userId;

        const isAssignedStaff =
            req.userRole === "staff" &&
            report.assignedTo?.toString() === req.userId;

        const isAdmin = req.userRole === "admin";

        if (!isCitizenOwner && !isAssignedStaff && !isAdmin) {
            res.status(403).json({
                message: "You are not authorized to view these comments"
            });
            return;
        }

        const comments = await Comment.find({
            report: reportId
        })
            .populate("user", "name email")
            .sort({ createdAt: 1 });

        res.status(200).json({
            message: "Comments fetched successfully",
            count: comments.length,
            comments
        });

    } catch (error) {
        console.error("Get comments error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};