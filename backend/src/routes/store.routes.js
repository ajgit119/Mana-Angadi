import express from "express";
import {
  createStore,
  getAllStores,
  getStoresByRegion,
  getStoreById,
  updateStore,
  deleteStore,
} from "../controllers/store.controller.js";

import { protect, allowOnlySuperAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", protect, allowOnlySuperAdmin, createStore);
router.get("/getall", protect, allowOnlySuperAdmin, getAllStores);
router.get("/by-region/:regionId",protect,allowOnlySuperAdmin,getStoresByRegion);
router.get("/getby/:id", protect, allowOnlySuperAdmin, getStoreById);
router.put("/update/:id", protect, allowOnlySuperAdmin, updateStore);
router.delete("/delete/:id", protect, allowOnlySuperAdmin, deleteStore);

export default router;
