import type { Request, Response, NextFunction } from "express";

export const allowRoles = (...roles: string[]) => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {

        if (!req.userRole || !roles.includes(req.userRole)) {
            res.status(403).json({
                message: "You are not authorized to access this resource"
            });
            return;
        }

        next();
    };
};