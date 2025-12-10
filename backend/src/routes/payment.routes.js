import express from "express";
import {
  createPayment,
  getAllPayments,
  getPaymentById,
  updatePayment,
  deletePayment,
  getPaymentsByOrderId
} from "../controllers/payment.controller.js";

import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", protect, createPayment);
router.get("/getall", protect, getAllPayments);
router.get("/getby/:id", protect, getPaymentById);
router.put("/update/:id", protect, updatePayment);
router.delete("/delete/:id", protect, deletePayment);

// EXTRA
router.get("/order/:orderId", protect, getPaymentsByOrderId);

export default router;
