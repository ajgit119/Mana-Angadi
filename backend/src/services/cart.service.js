import Cart from "../models/cart.model.js";

// CREATE
export const createCartService = async (data) => {
  return Cart.create(data);
};

// GET ALL
export const getAllCartsService = async () => {
  return Cart.find()
    .populate("user_id")
    .populate("vendor_outlet_id");
};

// GET BY ID
export const getCartByIdService = async (id) => {
  return Cart.findById(id)
    .populate("user_id")
    .populate("vendor_outlet_id");
};

// UPDATE
export const updateCartService = async (id, data) => {
  return Cart.findByIdAndUpdate(id, data, { new: true });
};

// DELETE
export const deleteCartService = async (id) => {
  return Cart.findByIdAndDelete(id);
};

// GET CART BY USER
export const getCartByUserService = async (userId) => {
  return Cart.findOne({ user_id: userId })
    .populate("vendor_outlet_id")
     .populate("user_id");
};
