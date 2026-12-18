
import mongoose, { Schema, Document } from "mongoose";

export interface INotification extends Document {
    recipient: mongoose.Types.ObjectId;

    message: string;

    report?: mongoose.Types.ObjectId;

    type:
        | "new_report"
        | "report_assigned"
        | "status_updated"
        | "report_resolved"
        | "new_comment";

    isRead: boolean;
}

const notificationSchema = new Schema<INotification>(
    {
        recipient: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        report: {
            type: Schema.Types.ObjectId,
            ref: "Report"
        },

        type: {
            type: String,
            enum: [
                "new_report",
                "report_assigned",
                "status_updated",
                "report_resolved",
                "new_comment"
            ],
            required: true
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

const Notification = mongoose.model<INotification>(
    "Notification",
    notificationSchema
);

export default Notification;
