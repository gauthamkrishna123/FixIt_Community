import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  getProfile,
  createStaff,
  getAllStaff,
  getStaffByDepartment,
  updateStaff,
  deleteStaff,
} from "../controllers/userController.js";
//temperory
import { allowRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();
router.post("/staff", protect, allowRoles("admin"), createStaff);
router.get("/profile", protect, getProfile);
router.get("/admin-test", protect, allowRoles("admin"), (req, res) => {
  res.json({ message: "Welcome Admin!" });
});
router.get("/staff", protect, allowRoles("admin"), getAllStaff);
router.get(
  "/staff/department/:departmentId",
  protect,
  allowRoles("admin"),
  getStaffByDepartment,
);
router.put("/staff/:staffId", protect, allowRoles("admin"), updateStaff);
router.delete("/staff/:staffId", protect, allowRoles("admin"), deleteStaff);
export default router;
