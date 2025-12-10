import express from "express";
import {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
} from "../controllers/role.controller.js";
import { protect,allowOnlySuperAdmin  } from "../middlewares/auth.middleware.js";

const router = express.Router();

// ✅ ADMIN ONLY
router.post("/create", protect, allowOnlySuperAdmin, createRole);
router.get("/getall", protect, allowOnlySuperAdmin,getAllRoles);
router.get("/getby/:id", protect,allowOnlySuperAdmin, getRoleById);
router.put("/update/:id", protect, allowOnlySuperAdmin,updateRole);
router.delete("/delete/:id", protect,  allowOnlySuperAdmin,deleteRole);

export default router;
