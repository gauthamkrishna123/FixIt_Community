
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

interface JwtPayload {
    userId: string;
}

export const protect = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // 1. Get Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                message: "Not authorized, token missing"
            });
            return;
        }

        // 2. Extract token
        const token = authHeader.split(" ")[1];

        if (!token) {
            res.status(401).json({
                message: "Invalid token"
            });
            return;
        }

        // 3. Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET as string
        ) as JwtPayload;

        // 4. Find authenticated user
        const user = await User.findById(decoded.userId);

        if (!user) {
            res.status(401).json({
                message: "User no longer exists"
            });
            return;
        }

        // 5. Attach user information to request
        req.userId = user._id.toString();
        req.userRole = user.role;

        req.departmentId = user.department?.toString();

        // 6. Allow next middleware/controller
        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};
