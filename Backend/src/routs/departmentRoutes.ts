
import express from "express";
import { createDepartment,getDepartments } from "../controllers/departmentController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.post(
    "/",
    protect,
    allowRoles("admin"),
    createDepartment
);
router.get(
    "/",
    protect,
    allowRoles("admin"),
    getDepartments
);
export default router;
