// import "dotenv/config";
// import mongoose from "mongoose";
// import bcrypt from "bcrypt";
// import User from "../models/user.js";
// import connectDB from "../config/db.js";

// const createAdmin = async () => {
//     try {
//         await connectDB();

//         const existingAdmin = await User.findOne({
//             email: "admin@gmail.com"
//         });

//         if (existingAdmin) {
//             console.log("Admin already exists");
//             return;
//         }

//         const hashedPassword = await bcrypt.hash("admin@123", 12);

//         await User.create({
//             name: "Admin",
//             email: "admin@gmail.com",
//             password: hashedPassword,
//             role: "admin"
//         });

//         console.log("Admin created successfully");
//     } catch (error) {
//         console.error("Error creating admin:", error);
//     } finally {
//         await mongoose.disconnect();
//     }
// };

// createAdmin();



import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/user.js";
import connectDB from "../config/db.js";

const createAdmin = async () => {
    try {
        await connectDB();

        const hashedPassword = await bcrypt.hash("nrlihcosmzduqoei", 12);

        const admin = await User.findOneAndUpdate(
            { email: "g4gauthamkrishnadas@gmail.com" },
            {
                $set: {
                    name: "Admin",
                    email: "g4gauthamkrishnadas@gmail.com",
                    password: hashedPassword,
                    role: "admin"
                }
            },
            { new: true, upsert: true }
        );

        console.log("Admin created/updated successfully:", admin.email);

    } catch (error) {
        console.error("Error creating/updating admin:", error);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();