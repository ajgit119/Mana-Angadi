import mongoose from "mongoose";
import {
  createCartService,
  getAllCartsService,
  getCartByIdService,
  updateCartService,
  deleteCartService,
  getCartByUserService
} from "../services/cart.service.js";

const validateObjectId = (id, fieldName, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: `Invalid ${fieldName} format`,
    });
  }
  return true;
};

// CREATE CART
export const createCart = async (req, res) => {
  try {
    const cart = await createCartService(req.body);

    res.json({
      success: true,
      message: "Cart created successfully",
      cart,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET ALL CARTS
export const getAllCarts = async (req, res) => {
  try {
    const carts = await getAllCartsService();

    res.json({
      success: true,
      total: carts.length,
      carts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET CART BY ID
export const getCartById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Cart ID", res)) return;

    const cart = await getCartByIdService(id);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    res.json({ success: true, cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE CART
export const updateCart = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Cart ID", res)) return;

    const cart = await updateCartService(id, req.body);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    res.json({
      success: true,
      message: "Cart updated successfully",
      cart,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE CART
export const deleteCart = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Cart ID", res)) return;

    const deleted = await deleteCartService(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    res.json({
      success: true,
      message: "Cart deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET CART BY USER ID
export const getCartByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!validateObjectId(userId, "User ID", res)) return;

    const cart = await getCartByUserService(userId);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "No cart found for this user",
      });
    }

    res.json({ success: true, cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
