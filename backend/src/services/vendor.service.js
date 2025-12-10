import Vendor from "../models/vendor.model.js";

// CREATE
export const createVendorService = async (data) => {
  return Vendor.create(data);
};

// GET ALL
export const getAllVendorsService = async () => {
  return Vendor.find().populate("owner_user_id");
};

// GET BY ID
export const getVendorByIdService = async (id) => {
  return Vendor.findById(id).populate("owner_user_id");
};

// UPDATE
export const updateVendorService = async (id, data) => {
  return Vendor.findByIdAndUpdate(id, data, { new: true });
};

// DELETE
export const deleteVendorService = async (id) => {
  return Vendor.findByIdAndDelete(id);
};
