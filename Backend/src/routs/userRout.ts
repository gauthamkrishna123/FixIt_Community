import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { getProfile, createStaff } from "../controllers/userController.js";
//temperory
import { allowRoles } from "../middlewares/roleMiddleware.js";


const router = express.Router();

router.get("/profile", protect, getProfile);
router.get(
    "/admin-test",
    protect,
    allowRoles("admin"),
    (req, res) => {
        res.json({ message: "Welcome Admin!" });
    }
);
router.post(
    "/staff",
    protect,
    allowRoles("admin"),
    createStaff
);
export default router;