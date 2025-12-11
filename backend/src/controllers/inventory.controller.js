import InventoryService from "../services/inventory.service.js";
import Inventory from "../models/inventory.model.js";

class InventoryController {
  async create(req, res) {
    try {
      const data = req.body;

      // Unique check: vendor_outlet_id + variant_id
      const exists = await Inventory.findOne({
        vendor_outlet_id: data.vendor_outlet_id,
        variant_id: data.variant_id,
      });

      if (exists) {
        return res.status(400).json({
          error: "Inventory already exists for this variant at this outlet",
        });
      }

      const inv = await InventoryService.createInventory(data);
      res.status(201).json(inv);

    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
  
  async getAll(req, res) {
  try {
    const inventory = await InventoryService.getAllInventory();
    return res.json(inventory);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

  async getByVariant(req, res) {
    const inv = await InventoryService.getInventoryByVariant(req.params.variant_id);
    res.json(inv);
  }

  async getByOutlet(req, res) {
    const inv = await InventoryService.getInventoryForOutlet(req.params.vendor_outlet_id);
    res.json(inv);
  }

  async update(req, res) {
    const updated = await InventoryService.updateInventory(req.params.id, req.body);
    res.json(updated);
  }

  async remove(req, res) {
    await InventoryService.deleteInventory(req.params.id);
    res.json({ message: "Inventory deleted" });
  }
}

export default new InventoryController();
