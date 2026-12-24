import { io } from "socket.io-client";

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjFmNjk0ZjMzYzVhZmZiNjNkMjU3NWIiLCJpYXQiOjE3OTgwOTA5MzYsImV4cCI6MTc5ODY5NTczNn0.eXqVLPaN2iXuQxaHrFopuHF4lyqbA2Rrx65ZDg7ktR8";

const socket = io("http://localhost:5000", {
    auth: {
        token: token
    }
});

socket.on("connect", () => {
    console.log("Connected successfully!");
    console.log("Socket ID:", socket.id);
});

socket.on("connect_error", (error) => {
    console.log("Connection failed:", error.message);
});

socket.on("newNotification", (notification) => {
    console.log("New notification received:");
    console.log(notification);
});