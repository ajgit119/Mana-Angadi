import express from "express";
import {
  createRegion,
  getAllRegions,
  getRegionById,
  updateRegion,
  deleteRegion,
} from "../controllers/region.controller.js";

import { protect, allowOnlySuperAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", protect, allowOnlySuperAdmin, createRegion);
router.get("/getall", protect, allowOnlySuperAdmin, getAllRegions);
router.get("/getby/:id", protect, allowOnlySuperAdmin, getRegionById);
router.put("/update/:id", protect, allowOnlySuperAdmin, updateRegion);
router.delete("/delete/:id", protect, allowOnlySuperAdmin, deleteRegion);

export default router;
