declare namespace Express {
    export interface Request {
        userId?: string;
        userRole?: "citizen" | "admin" | "staff";
        departmentId?: string | undefined;
    }
}