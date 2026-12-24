
import { Server } from "socket.io";
import type { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";

interface JwtPayload {
    userId: string;
}

let io: Server;

export const initializeSocket = (httpServer: HttpServer): void => {
    io = new Server(httpServer, {
        cors: {
            origin: "http://localhost:5173",
            methods: ["GET", "POST", "PATCH"]
        }
    });

    // Authenticate socket connection using JWT
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET as string
            ) as JwtPayload;

            socket.data.userId = decoded.userId;

            next();

        } catch (error) {
            next(new Error("Invalid or expired token"));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.data.userId as string;

        console.log("Authenticated user connected:", userId);

        // Join a private room for this user
        socket.join(userId);
        console.log("User joined private room:", userId);
        socket.on("disconnect", () => {
            console.log("User disconnected:", userId);
        });
    });
};

export const getIO = (): Server => {
    if (!io) {
        throw new Error("Socket.IO has not been initialized");
    }

    return io;
};
