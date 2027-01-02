
import type { Request, Response } from "express";
import Notification from "../models/Notification.js";
import { sendEmail } from "../services/emailService.js";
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
 //temporary



export const testEmail = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const email = req.body.email;

        if (!email) {
            res.status(400).json({
                message: "Email address is required"
            });
            return;
        }

        await sendEmail({
            to: email,
            subject: "Fix-It Community - Test Email",
            message: "Congratulations! Your Fix-It Community email notification system is working."
        });

        res.status(200).json({
            message: "Test email request completed"
        });

    } catch (error) {
        console.error("Test email error:", error);

        res.status(500).json({
            message: "Failed to send test email"
        });
    }
};