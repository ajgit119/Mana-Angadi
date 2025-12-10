import {
  createStoreService,
  getAllStoresService,
  getStoresByRegionService,
  getStoreByIdService,
  updateStoreService,
  deleteStoreService,
} from "../services/store.service.js";

// CREATE STORE
export const createStore = async (req, res) => {
  try {
    const store = await createStoreService(req.body);

    res.json({
      success: true,
      message: "Store created successfully",
      store,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET ALL STORES
export const getAllStores = async (req, res) => {
  try {
    const stores = await getAllStoresService();

    res.json({
      success: true,
      total: stores.length,
      stores,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET ALL STORES BY REGION
export const getStoresByRegion = async (req, res) => {
  try {
    const regionId = req.params.regionId;

    const stores = await getStoresByRegionService(regionId);

    if (stores.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No stores found for this region",
      });
    }

    res.json({
      success: true,
      total: stores.length,
      stores,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET STORE BY ID
export const getStoreById = async (req, res) => {
  try {
    const store = await getStoreByIdService(req.params.id);

    if (!store)
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });

    res.json({
      success: true,
      store,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE STORE
export const updateStore = async (req, res) => {
  try {
    const store = await updateStoreService(req.params.id, req.body);

    if (!store)
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });

    res.json({
      success: true,
      message: "Store updated successfully",
      store,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE STORE
export const deleteStore = async (req, res) => {
  try {
    const store = await deleteStoreService(req.params.id);

    if (!store)
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });

    res.json({
      success: true,
      message: "Store deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
