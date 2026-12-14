
import type { Request, Response } from "express";
import Department from "../models/Department.js";

export const createDepartment = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { name, description } = req.body;

        // Validate department name
        if (!name || !name.trim()) {
            res.status(400).json({
                message: "Department name is required"
            });
            return;
        }

        // Check whether department already exists
        const existingDepartment = await Department.findOne({
            name: name.trim()
        });

        if (existingDepartment) {
            res.status(409).json({
                message: "Department already exists"
            });
            return;
        }

        // Create department
        const department = await Department.create({
            name: name.trim(),
            description
        });

        res.status(201).json({
            message: "Department created successfully",
            department
        });

    } catch (error) {
        console.error("Create department error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getDepartments = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const departments = await Department.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            count: departments.length,
            departments
        });

    } catch (error) {
        console.error("Get departments error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};
