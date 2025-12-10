import express from "express";
import {
  createCart,
  getAllCarts,
  getCartById,
  updateCart,
  deleteCart,
  getCartByUser
} from "../controllers/cart.controller.js";

import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", protect, createCart);
router.get("/getall", protect, getAllCarts);
router.get("/getby/:id", protect, getCartById);
router.put("/update/:id", protect, updateCart);
router.delete("/delete/:id", protect, deleteCart);

// Extra: Get user cart
router.get("/user/:userId", protect, getCartByUser);

export default router;
