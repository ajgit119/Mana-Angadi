import Store from "../models/store.model.js";

// CREATE
export const createStoreService = async (data) => {
  return Store.create(data);
};

// GET ALL
export const getAllStoresService = async () => {
  return Store.find().populate("regionId");
};

// GET ALL BY REGION
export const getStoresByRegionService = async (regionId) => {
  return Store.find({ regionId }).populate("regionId");
};

// GET BY ID
export const getStoreByIdService = async (id) => {
  return Store.findById(id).populate("regionId");
};

// UPDATE
export const updateStoreService = async (id, data) => {
  return Store.findByIdAndUpdate(id, data, { new: true });
};

// DELETE
export const deleteStoreService = async (id) => {
  return Store.findByIdAndDelete(id);
};
