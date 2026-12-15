
import type { Request, Response } from "express";
import Report from "../models/Report.js";

export const createReport = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const {
            title,
            description,
            category,
            location
        } = req.body;

        // Validate required fields
        if (
            !title?.trim() ||
            !description?.trim() ||
            !category ||
            !location?.address?.trim()
        ) {
            res.status(400).json({
                message: "Please provide title, description, category and location"
            });
            return;
        }
        if(!req.userId){
            res.status(401).json({
                message:"user authentication required"
            });
            return;
        }
        // Create report
        const report = await Report.create({
            title: title.trim(),
            description: description.trim(),
            category,
            location,
            createdBy: req.userId
        });

        res.status(201).json({
            message: "Report submitted successfully",
            report
        });

    } catch (error) {
        console.error("Create report error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getAllReports = async (
    req: Request,
    res: Response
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
            reports
        });

    } catch (error) {
        console.error("Get all reports error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};