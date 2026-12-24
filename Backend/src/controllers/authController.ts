
import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import User from "../models/user.js";
import { generateToken } from "../utils/generateToken.js";

export const register = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { name, email, password } = req.body;

        // 1. Check required fields
        if (!name || !email || !password) {
            res.status(400).json({
                message: "Please provide name, email and password"
            });
            return;
        }

        // 2. Validate password length
        if (password.length < 8) {
            res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
            return;
        }

        // 3. Check whether email already exists
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            res.status(409).json({
                message: "Email already registered"
            });
            return;
        }

        // 4. Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 5. Create user
        const user = await User.create({
            name,
            email: email.trim().toLowerCase(),
            password: hashedPassword
            // Role defaults to citizen
        });

        // 6. Send response
        res.status(201).json({
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const login = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { email, password } = req.body;

        // 1. Validate input
        if (!email || !password) {
            res.status(400).json({
                message: "Email and password are required"
            });
            return;
        }

        // 2. Find user and explicitly include password
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            res.status(401).json({
                message: "Invalid email or password.."
            });
            return;
        }

        // 3. Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            res.status(401).json({
                message: "Invalid email or passwordd"
            });
            return;
        }

        // 4. Generate JWT
        const token = generateToken(user._id.toString());

        // 5. Send response
        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};
