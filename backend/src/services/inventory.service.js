import Inventory from "../models/inventory.model.js";
import ProductVariant from "../models/productVariant.model.js";

class InventoryService {
  async createInventory(data) {
    return await Inventory.create(data);
  }

  async updateInventory(id, data) {
    return await Inventory.findByIdAndUpdate(id, data, { new: true });

  }

  async getAllInventory() {
  return await Inventory.find()
    .populate("variant_id")
    .populate("vendor_outlet_id");
}

  async getInventoryByVariant(variant_id) {
    return await Inventory.find({ variant_id }).populate("vendor_outlet_id");
  }

  async getInventoryForOutlet(vendor_outlet_id) {
    return await Inventory.find({ vendor_outlet_id }).populate("variant_id");
  }

  async deleteInventory(id) {
    return await Inventory.findByIdAndDelete(id);
  }
}

export default new InventoryService();
