import VendorOutlet from "../models/vendorOutlet.model.js";

// CREATE
export const createVendorOutletService = async (data) => {
  return VendorOutlet.create(data);
};

// GET ALL
export const getAllVendorOutletsService = async () => {
  return VendorOutlet.find()
    .populate("vendor_id")
    .populate("address_id");
};

// GET BY ID
export const getVendorOutletByIdService = async (id) => {
  return VendorOutlet.findById(id)
    .populate("vendor_id")
    .populate("address_id");
};

// UPDATE
export const updateVendorOutletService = async (id, data) => {
  return VendorOutlet.findByIdAndUpdate(id, data, { new: true });
};

// DELETE
export const deleteVendorOutletService = async (id) => {
  return VendorOutlet.findByIdAndDelete(id);
};

// GET ALL OUTLETS FOR A VENDOR
export const getVendorOutletsByVendorService = async (vendorId) => {
  return VendorOutlet.find({ vendor_id: vendorId }).populate("address_id");
};
