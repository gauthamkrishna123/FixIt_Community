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