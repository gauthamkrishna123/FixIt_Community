
import mongoose from "mongoose";
import Notification from "../models/Notification.js";

interface CreateNotificationData {
    recipient: string | mongoose.Types.ObjectId;
    message: string;
    report?: string | mongoose.Types.ObjectId;
    type:
        | "new_report"
        | "report_assigned"
        | "status_updated"
        | "report_resolved"
        | "new_comment";
}

export const createNotification = async (
    data: CreateNotificationData
): Promise<void> => {
    try {
        await Notification.create({
            recipient: data.recipient,
            message: data.message,
            ...(data.report !== undefined && {
                report: data.report
            }),
            type: data.type
        });
    } catch (error) {
        console.error("Create notification error:", error);
    }
};
