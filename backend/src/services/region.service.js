import Region from "../models/region.model.js";

// CREATE REGION
export const createRegionService = async (data) => {
  return Region.create(data);
};

// GET ALL REGIONS
export const getAllRegionsService = async () => {
  return Region.find();
};

// GET REGION BY ID
export const getRegionByIdService = async (id) => {
  return Region.findById(id);
};

// UPDATE REGION
export const updateRegionService = async (id, data) => {
  return Region.findByIdAndUpdate(id, data, { new: true });
};

// DELETE REGION
export const deleteRegionService = async (id) => {
  return Region.findByIdAndDelete(id);
};
