
import mongoose, { Schema, Document } from "mongoose";

export interface IDepartment extends Document {
    name: string;
    description?: string;
}

const departmentSchema = new Schema<IDepartment>(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        }
    },
    { timestamps: true }
);

const Department = mongoose.model<IDepartment>(
    "Department",
    departmentSchema
);

export default Department;
