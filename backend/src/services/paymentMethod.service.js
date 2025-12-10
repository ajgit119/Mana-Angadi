import PaymentMethod from "../models/paymentMethod.model.js";

// CREATE
export const createPaymentMethodService = async (data) => {
  return PaymentMethod.create(data);
};

// GET ALL METHODS OF A USER
export const getUserPaymentMethodsService = async (userId) => {
  return PaymentMethod.find({ user_id: userId });
};

// GET BY ID
export const getPaymentMethodByIdService = async (id) => {
  return PaymentMethod.findById(id);
};

// UPDATE
export const updatePaymentMethodService = async (id, data) => {
  return PaymentMethod.findByIdAndUpdate(id, data, { new: true });
};

// DELETE
export const deletePaymentMethodService = async (id) => {
  return PaymentMethod.findByIdAndDelete(id);
};
