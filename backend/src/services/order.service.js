import Order from "../models/order.model.js";

// CREATE
export const createOrderService = async (data) => {
  return Order.create(data);
};

// GET ALL
export const getAllOrdersService = async () => {
  return Order.find()
    .populate("user_id")
    .populate("store_id")
    .populate("address_id");
};

// GET ONE BY ID
export const getOrderByIdService = async (id) => {
  return Order.findById(id)
    .populate("user_id")
    .populate("store_id")
    .populate("address_id");
};

// UPDATE
export const updateOrderService = async (id, data) => {
  return Order.findByIdAndUpdate(id, data, { new: true });
};

// DELETE
export const deleteOrderService = async (id) => {
  return Order.findByIdAndDelete(id);
};

// GET BY USER
export const getOrdersByUserService = async (userId) => {
  return Order.find({ user_id: userId }).populate("store_id");
};

// GET BY STORE
export const getOrdersByStoreService = async (storeId) => {
  return Order.find({ store_id: storeId }).populate("user_id");
};

// GET BY ADDRESS
export const getOrdersByAddressService = async (addressId) => {
  return Order.find({ address_id: addressId })
    .populate("user_id")
    .populate("store_id");
};
