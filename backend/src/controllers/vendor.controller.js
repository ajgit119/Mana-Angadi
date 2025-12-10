import mongoose from "mongoose";
import {
  createVendorService,
  getAllVendorsService,
  getVendorByIdService,
  updateVendorService,
  deleteVendorService
} from "../services/vendor.service.js";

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
export const createVendor = async (req, res) => {
  try {
    const vendor = await createVendorService(req.body);

    res.status(201).json({
      success: true,
      message: "Vendor created successfully",
      vendor,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET ALL
export const getAllVendors = async (req, res) => {
  try {
    const vendors = await getAllVendorsService();

    res.json({
      success: true,
      total: vendors.length,
      vendors,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET ONE
export const getVendorById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Vendor ID", res)) return;

    const vendor = await getVendorByIdService(id);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found",
      });
    }

    res.json({ success: true, vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE
export const updateVendor = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Vendor ID", res)) return;

    const vendor = await updateVendorService(id, req.body);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found",
      });
    }

    res.json({
      success: true,
      message: "Vendor updated successfully",
      vendor,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE
export const deleteVendor = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, "Vendor ID", res)) return;

    const deleted = await deleteVendorService(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found",
      });
    }

    res.json({
      success: true,
      message: "Vendor deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
