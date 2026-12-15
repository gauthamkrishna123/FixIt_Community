import mongoose, { Schema, Document } from "mongoose";

export interface IReport extends Document {
  title: string;
  description: string;
  category:
    | "streetlight"
    | "water"
    | "garbage"
    | "pothole"
    | "drainage"
    | "public_property"
    | "other";

  location: {
    address: string;
    latitude?: number;
    longitude?: number;
  };

  imageUrl?: string;

  status: "pending" | "assigned" | "in_progress" | "resolved" | "rejected";

  createdBy: mongoose.Types.ObjectId;
  assignedDepartment?: mongoose.Types.ObjectId;
  assignedTo?: mongoose.Types.ObjectId;
}

const reportSchema = new Schema<IReport>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "streetlight",
        "water",
        "garbage",
        "pothole",
        "drainage",
        "public_property",
        "other",
      ],
      required: true,
    },

    location: {
      address: {
        type: String,
        required: true,
        trim: true,
      },
      latitude: Number,
      longitude: Number,
    },

    imageUrl: {
      type: String,
    },

    status: {
      type: String,
      enum: ["pending", "assigned", "in_progress", "resolved", "rejected"],
      default: "pending",
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedDepartment: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },

    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

const Report = mongoose.model<IReport>("Report", reportSchema);

export default Report;




