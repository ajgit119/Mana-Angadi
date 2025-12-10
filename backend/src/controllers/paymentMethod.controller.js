import mongoose from "mongoose";
import {
  createPaymentMethodService,
  getUserPaymentMethodsService,
  getPaymentMethodByIdService,
  updatePaymentMethodService,
  deletePaymentMethodService
} from "../services/paymentMethod.service.js";

const validateObjectId = (id, name, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ success: false, message: `Invalid ${name}` });
    return false;
  }
  return true;
};

// CREATE
export const createPaymentMethod = async (req, res) => {
  try {
    const method = await createPaymentMethodService(req.body);

    res.json({
      success: true,
      message: "Payment method added",
      method,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET ALL METHODS FOR A USER
export const getUserPaymentMethods = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!validateObjectId(userId, "User ID", res)) return;

    const methods = await getUserPaymentMethodsService(userId);

    if (!methods.length) {
      return res.status(404).json({
        success: false,
        message: "No payment methods found",
      });
    }

    res.json({
      success: true,
      total: methods.length,
      methods,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET METHOD BY ID
export const getPaymentMethodById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Payment Method ID", res)) return;

    const method = await getPaymentMethodByIdService(id);

    if (!method) {
      return res.status(404).json({
        success: false,
        message: "Payment method not found",
      });
    }

    res.json({ success: true, method });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE
export const updatePaymentMethod = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Payment Method ID", res)) return;

    const method = await updatePaymentMethodService(id, req.body);

    if (!method) {
      return res.status(404).json({
        success: false,
        message: "Payment method not found",
      });
    }

    res.json({
      success: true,
      message: "Payment method updated",
      method,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE
export const deletePaymentMethod = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Payment Method ID", res)) return;

    const deleted = await deletePaymentMethodService(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Payment method not found",
      });
    }

    res.json({
      success: true,
      message: "Payment method deleted",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
