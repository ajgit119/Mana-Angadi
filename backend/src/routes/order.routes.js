import express from "express";
import {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  getOrdersByUser,
  getOrdersByStore,
  getOrdersByAddress
} from "../controllers/order.controller.js";

import { protect, allowOnlySuperAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", protect, createOrder);
router.get("/getall", protect, allowOnlySuperAdmin, getAllOrders);
router.get("/getby/:id", protect, getOrderById);
router.put("/update/:id", protect, updateOrder);
router.delete("/delete/:id", protect, allowOnlySuperAdmin, deleteOrder);
router.get("/user/:userId", protect, getOrdersByUser);
router.get("/store/:storeId", protect, getOrdersByStore);
router.get("/address/:addressId", protect, getOrdersByAddress);


export default router;
