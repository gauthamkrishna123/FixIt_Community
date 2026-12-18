
import type { Request, Response } from "express";
import Notification from "../models/Notification.js";

// Get logged-in user's notifications
export const getMyNotifications = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        if (!req.userId) {
            res.status(401).json({
                message: "Authentication required"
            });
            return;
        }

        const notifications = await Notification.find({
            recipient: req.userId
        })
            .populate("report", "title status")
            .sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            recipient: req.userId,
            isRead: false
        });

        res.status(200).json({
            message: "Notifications fetched successfully",
            totalNotifications: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {
        console.error("Get notifications error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};
