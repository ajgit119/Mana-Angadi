import express from "express";
import {
  createEmployee,
  getAllEmployees,
  updateEmployee,
  deactivateEmployee,
} from "../controllers/employee.controller.js";
import { protect, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = express.Router();

// ✅ ADMIN ONLY ROUTES
router.post("/create", protect, authorizeRoles("admin"), createEmployee);
router.get("/getall", protect, authorizeRoles("admin"), getAllEmployees);
router.put("/getby:id", protect, authorizeRoles("admin"), updateEmployee);
router.put("/deactivate/:id", protect, authorizeRoles("admin"), deactivateEmployee);

export default router;
