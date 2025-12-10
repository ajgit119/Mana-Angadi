import { Address } from "../models/address.model.js";
import mongoose from "mongoose";

// CREATE Address
export const createAddressService = async (data) => {
  // If isDefault = true, remove previous default for that user
  if (data.isDefault) {
    await Address.updateMany({ userId: data.userId }, { isDefault: false });
  }

  const address = await Address.create(data);
  return address;
};

// GET Address by ID
export const getAddressByIdService = async (addressId) => {
  const address = await Address.findById(addressId);
  return address;
};

// GET all addresses by userId
export const getAddressesByUserIdService = async (userId) => {
  const addresses = await Address.find({ userId }).sort({ createdAt: -1 });
  return addresses;
};



// UPDATE Address
export const updateAddressService = async (addressId, data) => {
  // If isDefault is set to true again, unset previous default
  if (data.isDefault) {
    const existingAddress = await Address.findById(addressId);
    await Address.updateMany(
      { userId: existingAddress.userId },
      { isDefault: false }
    );
  }

  const updatedAddress = await Address.findByIdAndUpdate(addressId, data, {
    new: true,
    runValidators: true,
  });

  return updatedAddress;
};

// DELETE Address
export const deleteAddressService = async (addressId) => {
  const deleted = await Address.findByIdAndDelete(addressId);
  return deleted;
};
