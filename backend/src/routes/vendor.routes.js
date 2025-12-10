import express from "express";
import {
  createVendor,
  getAllVendors,
  getVendorById,
  updateVendor,
  deleteVendor,
} from "../controllers/vendor.controller.js";

import { protect, allowOnlySuperAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", protect, allowOnlySuperAdmin, createVendor);
router.get("/getall", protect, allowOnlySuperAdmin, getAllVendors);
router.get("/getby/:id", protect, allowOnlySuperAdmin, getVendorById);
router.put("/update/:id", protect, allowOnlySuperAdmin, updateVendor);
router.delete("/delete/:id", protect, allowOnlySuperAdmin, deleteVendor);

export default router;
