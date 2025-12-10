import {
  createAddressService,
  getAddressByIdService,
  getAddressesByUserIdService,
  updateAddressService,
  deleteAddressService,
} from "../services/address.service.js";

// CREATE
export const createAddress = async (req, res) => {
  try {
    const address = await createAddressService(req.body);
    res
      .status(201)
      .json({
        success: true,
        message: "Address Created Successfully",
        address,
      });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET by ID
export const getAddressById = async (req, res) => {
  try {
    const address = await getAddressByIdService(req.params.id);
    if (!address)
      return res
        .status(404)
        .json({ success: false, message: "Address not found" });

    res.json({
      success: true,
      message: "Address Fetched ById Successfully",
      address,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET by UserID
export const getAddressesByUserId = async (req, res) => {
  try {
    const addresses = await getAddressesByUserIdService(req.params.userId);
    res.json({
      success: true,
      message: "Address Fetched By UserId Successfully",
      addresses,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// UPDATE
export const updateAddress = async (req, res) => {
  try {
    const updated = await updateAddressService(req.params.id, req.body);

    if (!updated)
      return res
        .status(404)
        .json({ success: false, message: "Address not found" });

    res.json({
      success: true,
      message: "Address Updated Successfully",
      address: updated,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE
export const deleteAddress = async (req, res) => {
  try {
    const deleted = await deleteAddressService(req.params.id);

    if (!deleted)
      return res
        .status(404)
        .json({ success: false, message: "Address not found" });

    res.json({ success: true, message: "Address deleted successfully" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
