import express from "express";
import {
  createVendorOutlet,
  getAllVendorOutlets,
  getVendorOutletById,
  updateVendorOutlet,
  deleteVendorOutlet,
  getVendorOutletsByVendor
} from "../controllers/vendorOutlet.controller.js";

import { protect, allowOnlySuperAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", protect, allowOnlySuperAdmin, createVendorOutlet);
router.get("/getall", protect, allowOnlySuperAdmin, getAllVendorOutlets);
router.get("/getby/:id", protect, allowOnlySuperAdmin, getVendorOutletById);
router.put("/update/:id", protect, allowOnlySuperAdmin, updateVendorOutlet);
router.delete("/delete/:id", protect, allowOnlySuperAdmin, deleteVendorOutlet);

// Extra: Get all outlets for a vendor
router.get("/vendor/:vendorId", protect, allowOnlySuperAdmin, getVendorOutletsByVendor);

export default router;
