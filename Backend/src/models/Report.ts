import mongoose, { Schema, Document } from "mongoose";

export interface IAssignmentHistory {
    department: mongoose.Types.ObjectId;
    staff: mongoose.Types.ObjectId;
    assignedBy: mongoose.Types.ObjectId;
    assignedAt: Date;
}
export interface IStatusHistory {
    status:
        | "pending"
        | "assigned"
        | "in_progress"
        | "resolved"
        | "rejected";

    updatedBy: mongoose.Types.ObjectId;
    updatedAt: Date;
}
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
  assignmentHistory: IAssignmentHistory[];
  statusHistory: IStatusHistory[];
  upvotes: mongoose.Types.ObjectId[];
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
    assignmentHistory: [
    {
        department: {
            type: Schema.Types.ObjectId,
            ref: "Department",
            required: true
        },
        staff: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        assignedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        assignedAt: {
            type: Date,
            default: Date.now
        }
    }
],
statusHistory: [
    {
        status: {
            type: String,
            enum: [
                "pending",
                "assigned",
                "in_progress",
                "resolved",
                "rejected"
            ],
            required: true
        },
        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        updatedAt: {
            type: Date,
            default: Date.now
        }
    }
],
upvotes: [
    {
        type: Schema.Types.ObjectId,
        ref: "User"
    }
],
  },
  { timestamps: true },
);

const Report = mongoose.model<IReport>("Report", reportSchema);

export default Report;




