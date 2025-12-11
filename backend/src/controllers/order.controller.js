import mongoose from "mongoose";
import { logOrderStatus } from "../utils/logOrderStatus.js";
import {
  createOrderService,
  getAllOrdersService,
  getOrderByIdService,
  updateOrderService,
  deleteOrderService,
  getOrdersByUserService,
  getOrdersByStoreService,
  getOrdersByAddressService,
} from "../services/order.service.js";

// Helper to validate ObjectId
const validateObjectId = (id, fieldName, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: `Invalid ${fieldName} format`,
    });
  }
  return true;
};

// CREATE
export const createOrder = async (req, res) => {
  try {
    const order = await createOrderService(req.body);

    res.json({
      success: true,
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET ALL
export const getAllOrders = async (req, res) => {
  try {
    const orders = await getAllOrdersService();

    res.json({
      success: true,
      total: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET ORDER BY ID
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Order ID", res)) return;

    const order = await getOrderByIdService(id);

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE ORDER
export const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Order ID", res)) return;

    // 1️⃣ Fetch existing order (to compare statuses)
    const existingOrder = await getOrderByIdService(id);

    if (!existingOrder) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const oldStatus = existingOrder.status;
    const newStatus = req.body.status;
    const notes = req.body.notes || null;

    // 2️⃣ Update the order
    const updatedOrder = await updateOrderService(id, req.body);

    // 3️⃣ Log status change only if NEW status is different
    if (newStatus && newStatus !== oldStatus) {
      await logOrderStatus({
        order_id: id,
        old_status: oldStatus,
        new_status: newStatus,
        changed_by_user_id: req.user?._id || null, // requires auth
        notes: notes || `Status changed from ${oldStatus} to ${newStatus}`
      });
    }

    res.json({
      success: true,
      message: "Order updated successfully",
      order: updatedOrder,
    });

  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE ORDER
export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Order ID", res)) return;

    const deleted = await deleteOrderService(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET USER ORDERS
export const getOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!validateObjectId(userId, "User ID", res)) return;

    const orders = await getOrdersByUserService(userId);

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "No orders found for this user",
      });
    }

    res.json({
      success: true,
      total: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET STORE ORDERS
export const getOrdersByStore = async (req, res) => {
  try {
    const { storeId } = req.params;

    if (!validateObjectId(storeId, "Store ID", res)) return;

    const orders = await getOrdersByStoreService(storeId);

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "No orders found for this store",
      });
    }

    res.json({
      success: true,
      total: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET ORDERS BY ADDRESS
export const getOrdersByAddress = async (req, res) => {
  try {
    const { addressId } = req.params;

    if (!validateObjectId(addressId, "Address ID", res)) return;

    const orders = await getOrdersByAddressService(addressId);

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "No orders found for this address",
      });
    }

    res.json({
      success: true,
      total: orders.length,
      orders,
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
