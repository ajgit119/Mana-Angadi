import OrderItemService from "../services/orderItem.service.js";
import Product from "../models/product.model.js";
import ProductVariant from "../models/productVariant.model.js";
import Inventory from "../models/inventory.model.js";

class OrderItemController {

  async create(req, res) {
    try {
      const {
        order_id, 
        product_id,
        variant_id,
        quantity,
        notes
      } = req.body;

      if (!order_id || !product_id || !variant_id || !quantity) {
        return res.status(400).json({
          error: "order_id, product_id, variant_id, quantity are required"
        });
      }

      // Fetch product & variant snapshots
      const product = await Product.findById(product_id);
      const variant = await ProductVariant.findById(variant_id);

      if (!product || !variant) {
        return res.status(400).json({ error: "Invalid product or variant" });
      }

      // Get price from inventory (vendor-specific) or variant base_price
      const inventory = await Inventory.findOne({ variant_id });
      const unit_price = inventory?.price ?? variant.base_price;

      const total_price = unit_price * quantity;

      const newItem = await OrderItemService.createItem({
        order_id,
        product_id,
        variant_id,
        product_name: product.name,          // snapshot
        variant_title: variant.title,        // snapshot
        unit: variant.unit,
        quantity_value: variant.quantity_value,
        quantity,
        unit_price,
        total_price,
        notes: notes || null
      });

      return res.status(201).json(newItem);

    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  async getAll(req, res) {
    const items = await OrderItemService.getAll();
    return res.json(items);
  }

  async getByOrder(req, res) {
    const items = await OrderItemService.getItemsByOrder(req.params.order_id);
    return res.json(items);
  }

  async getOne(req, res) {
    const item = await OrderItemService.getOne(req.params.id);
    return res.json(item);
  }

  async update(req, res) {
    const updated = await OrderItemService.updateItem(req.params.id, req.body);
    return res.json(updated);
  }

  async remove(req, res) {
    await OrderItemService.deleteItem(req.params.id);
    return res.json({ message: "Order item deleted" });
  }
}

export default new OrderItemController();
