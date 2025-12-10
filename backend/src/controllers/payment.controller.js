import mongoose from "mongoose";
import {
  createPaymentService,
  getAllPaymentsService,
  getPaymentByIdService,
  updatePaymentService,
  deletePaymentService,
  getPaymentsByOrderIdService
} from "../services/payment.service.js";

const validateObjectId = (id, label, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ success: false, message: `Invalid ${label}` });
    return false;
  }
  return true;
};

// CREATE PAYMENT
export const createPayment = async (req, res) => {
  try {
    const payment = await createPaymentService(req.body);

    res.json({
      success: true,
      message: "Payment created successfully",
      payment,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET ALL PAYMENTS
export const getAllPayments = async (req, res) => {
  try {
    const payments = await getAllPaymentsService();

    res.json({
      success: true,
      total: payments.length,
      payments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET PAYMENT BY ID
export const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Payment ID", res)) return;

    const payment = await getPaymentByIdService(id);

    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }

    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE PAYMENT
export const updatePayment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Payment ID", res)) return;

    const payment = await updatePaymentService(id, req.body);

    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }

    res.json({
      success: true,
      message: "Payment updated",
      payment,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE PAYMENT
export const deletePayment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Payment ID", res)) return;

    const deleted = await deletePaymentService(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }

    res.json({
      success: true,
      message: "Payment deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET PAYMENTS FOR AN ORDER
export const getPaymentsByOrderId = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!validateObjectId(orderId, "Order ID", res)) return;

    const payments = await getPaymentsByOrderIdService(orderId);

    if (!payments.length) {
      return res.status(404).json({
        success: false,
        message: "No payments found for this order",
      });
    }

    res.json({
      success: true,
      total: payments.length,
      payments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
