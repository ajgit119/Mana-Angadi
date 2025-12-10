import mongoose from "mongoose";
import {
  createVendorOutletService,
  getAllVendorOutletsService,
  getVendorOutletByIdService,
  updateVendorOutletService,
  deleteVendorOutletService,
  getVendorOutletsByVendorService
} from "../services/vendorOutlet.service.js";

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
export const createVendorOutlet = async (req, res) => {
  try {
    const outlet = await createVendorOutletService(req.body);

    res.json({
      success: true,
      message: "Vendor outlet created successfully",
      outlet,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET ALL
export const getAllVendorOutlets = async (req, res) => {
  try {
    const outlets = await getAllVendorOutletsService();

    res.json({
      success: true,
      total: outlets.length,
      outlets,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET BY ID
export const getVendorOutletById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "VendorOutlet ID", res)) return;

    const outlet = await getVendorOutletByIdService(id);

    if (!outlet) {
      return res.status(404).json({
        success: false,
        message: "Vendor outlet not found",
      });
    }

    res.json({ success: true, outlet });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE
export const updateVendorOutlet = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "VendorOutlet ID", res)) return;

    const outlet = await updateVendorOutletService(id, req.body);

    if (!outlet) {
      return res.status(404).json({
        success: false,
        message: "Vendor outlet not found",
      });
    }

    res.json({
      success: true,
      message: "Vendor outlet updated successfully",
      outlet,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE
export const deleteVendorOutlet = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "VendorOutlet ID", res)) return;

    const deleted = await deleteVendorOutletService(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Vendor outlet not found",
      });
    }

    res.json({
      success: true,
      message: "Vendor outlet deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET ALL OUTLETS FOR A VENDOR
export const getVendorOutletsByVendor = async (req, res) => {
  try {
    const { vendorId } = req.params;

    if (!validateObjectId(vendorId, "Vendor ID", res)) return;

    const outlets = await getVendorOutletsByVendorService(vendorId);

    if (!outlets.length) {
      return res.status(404).json({
        success: false,
        message: "No outlets found for this vendor",
      });
    }

    res.json({
      success: true,
      total: outlets.length,
      outlets,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
