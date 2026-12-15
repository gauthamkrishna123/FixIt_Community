import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../models/user.js";
import Department from "../models/Department.js";

export const getProfile = (
    req: Request,
    res: Response
): void => {
    res.status(200).json({
        message: "Protected profile accessed successfully",
        userId: req.userId,
        role: req.userRole,
        departmentId: req.departmentId
    });
};


export const createStaff = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { name, email, password, departmentId } = req.body;

        // Validate required fields
        if (!name || !email || !password || !departmentId) {
            res.status(400).json({
                message: "Please provide all required fields"
            });
            return;
        }

        if (password.length < 8) {
            res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
            return;
        }

        // Validate department ID
        if (!mongoose.isValidObjectId(departmentId)) {
            res.status(400).json({
                message: "Invalid department ID"
            });
            return;
        }

        // Check whether department exists
        const department = await Department.findById(departmentId);

        if (!department) {
            res.status(404).json({
                message: "Department not found"
            });
            return;
        }

        // Check duplicate email
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            res.status(409).json({
                message: "Email already registered"
            });
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create staff account
        const staff = await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            role: "staff",
            department: department._id
        });

        res.status(201).json({
            message: "Staff account created successfully",
            staff: {
                id: staff._id,
                name: staff.name,
                email: staff.email,
                role: staff.role,
                department: department.name
            }
        });

    } catch (error) {
        console.error("Create staff error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getAllStaff = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const staff = await User.find({ role: "staff" })
            .select("-password")
            .populate("department", "name description")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: staff.length,
            staff
        });

    } catch (error) {
        console.error("Get all staff error:", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const getStaffByDepartment = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const departmentId = req.params.departmentId;

        // Validate department ID
     if (
    typeof departmentId !== "string" ||
    !mongoose.isValidObjectId(departmentId)
) {
    res.status(400).json({
        message: "Invalid department ID"
    });
    return;
}

        // Check whether department exists
        const department = await Department.findById(departmentId);

        if (!department) {
            res.status(404).json({
                message: "Department not found"
            });
            return;
        }

        // Find staff belonging to this department
        const staff = await User.find({
            role: "staff",
            department: departmentId
        })
            .select("-password")
            .populate("department", "name description");

        res.status(200).json({
            department: department.name,
            count: staff.length,
            staff
        });

    } catch (error) {
        console.error("Get staff by department error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const updateStaff = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const staffId = req.params.staffId;
        const { name, email, departmentId } = req.body;

        // Validate staff ID
      if (
    typeof staffId !== "string" ||
    !mongoose.isValidObjectId(staffId)
) {
    res.status(400).json({
        message: "Invalid staff ID"
    });
    return;
}

        // Find staff account
        const staff = await User.findOne({
            _id: staffId,
            role: "staff"
        });

        if (!staff) {
            res.status(404).json({
                message: "Staff member not found"
            });
            return;
        }

        // Validate name
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                res.status(400).json({
                    message: "Name cannot be empty"
                });
                return;
            }
            staff.name = name.trim();
        }

        // Validate email
        if (email !== undefined) {
            if (typeof email !== "string" || !email.trim()) {
                res.status(400).json({
                    message: "Valid email is required"
                });
                return;
            }

            const normalizedEmail = email.trim().toLowerCase();

            const existingEmail = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: staffId }
            });

            if (existingEmail) {
                res.status(409).json({
                    message: "Email already in use"
                });
                return;
            }

            staff.email = normalizedEmail;
        }

        // Update department
        if (departmentId !== undefined) {
            if (!mongoose.isValidObjectId(departmentId)) {
                res.status(400).json({
                    message: "Invalid department ID"
                });
                return;
            }

            const department = await Department.findById(departmentId);

            if (!department) {
                res.status(404).json({
                    message: "Department not found"
                });
                return;
            }

            staff.department = department._id;
        }

        await staff.save();

        const updatedStaff = await User.findById(staff._id)
            .select("-password")
            .populate("department", "name description");

        res.status(200).json({
            message: "Staff updated successfully",
            staff: updatedStaff
        });

    } catch (error) {
        console.error("Update staff error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const deleteStaff = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const staffId = req.params.staffId;

        // Validate staff ID
        if (
            typeof staffId !== "string" ||
            !mongoose.isValidObjectId(staffId)
        ) {
            res.status(400).json({
                message: "Invalid staff ID"
            });
            return;
        }

        // Find and delete staff
        const staff = await User.findOneAndDelete({
            _id: staffId,
            role: "staff"
        });

        if (!staff) {
            res.status(404).json({
                message: "Staff member not found"
            });
            return;
        }

        res.status(200).json({
            message: "Staff account deleted successfully"
        });

    } catch (error) {
        console.error("Delete staff error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};
