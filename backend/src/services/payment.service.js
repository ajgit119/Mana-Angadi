import Payment from "../models/payment.model.js";

// CREATE
export const createPaymentService = async (data) => {
  return Payment.create(data);
};

// GET ALL
export const getAllPaymentsService = async () => {
  return Payment.find().populate("order_id");
};

// GET BY ID
export const getPaymentByIdService = async (id) => {
  return Payment.findById(id).populate("order_id");
};

// UPDATE
export const updatePaymentService = async (id, data) => {
  return Payment.findByIdAndUpdate(id, data, { new: true });
};

// DELETE
export const deletePaymentService = async (id) => {
  return Payment.findByIdAndDelete(id);
};

// GET PAYMENTS BY ORDER ID
export const getPaymentsByOrderIdService = async (orderId) => {
  return Payment.find({ order_id: orderId });
};
