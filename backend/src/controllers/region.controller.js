import {
  createRegionService,
  getAllRegionsService,
  getRegionByIdService,
  updateRegionService,
  deleteRegionService,
} from "../services/region.service.js";

// CREATE
export const createRegion = async (req, res) => {
  try {
    const region = await createRegionService(req.body);

    res.json({
      success: true,
      message: "Region created successfully",
      region,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET ALL
export const getAllRegions = async (req, res) => {
  try {
    const regions = await getAllRegionsService();

    res.json({
      success: true,
      total: regions.length,
      regions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET BY ID
export const getRegionById = async (req, res) => {
  try {
    const region = await getRegionByIdService(req.params.id);

    if (!region)
      return res
        .status(404)
        .json({ success: false, message: "Region not found" });

    res.json({
      success: true,
      region,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE
export const updateRegion = async (req, res) => {
  try {
    const region = await updateRegionService(req.params.id, req.body);

    if (!region)
      return res
        .status(404)
        .json({ success: false, message: "Region not found" });

    res.json({
      success: true,
      message: "Region updated successfully",
      region,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE
export const deleteRegion = async (req, res) => {
  try {
    const region = await deleteRegionService(req.params.id);

    if (!region)
      return res
        .status(404)
        .json({ success: false, message: "Region not found" });

    res.json({
      success: true,
      message: "Region deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
