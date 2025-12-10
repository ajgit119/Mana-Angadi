import express from "express";
import {
  createPaymentMethod,
  getUserPaymentMethods,
  getPaymentMethodById,
  updatePaymentMethod,
  deletePaymentMethod
} from "../controllers/paymentMethod.controller.js";

import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", protect, createPaymentMethod);
router.get("/user/:userId", protect, getUserPaymentMethods);
router.get("/getby/:id", protect, getPaymentMethodById);
router.put("/update/:id", protect, updatePaymentMethod);
router.delete("/delete/:id", protect, deletePaymentMethod);

export default router;
