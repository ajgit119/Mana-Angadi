import CartItemService from "../services/cartItem.service.js";
import CartItem from "../models/cartItem.model.js";
import Inventory from "../models/inventory.model.js";

class CartItemController {

  async add(req, res) {
    try {
      const { cart_id, variant_id, quantity } = req.body;

      // Validate input
      if (!cart_id || !variant_id || !quantity) {
        return res.status(400).json({ error: "cart_id, variant_id, quantity are required" });
      }

      // Check pricing from inventory (snapshot)
      const inventory = await Inventory.findOne({ variant_id });
      if (!inventory) {
        return res.status(400).json({ error: "Inventory not found for this variant" });
      }

      const price = inventory.price ?? null;
      const base_price =
        price !== null
          ? price
          : (await import("../models/productVariant.model.js")).default.findById(variant_id).base_price;

      // Prevent duplicates
      const exists = await CartItem.findOne({ cart_id, variant_id });

      if (exists) {
        return res.status(400).json({ error: "Item already exists in cart. Use update instead." });
      }

      const item = await CartItemService.addItem({
        cart_id,
        variant_id,
        quantity,
        unit_price: base_price,
      });

      return res.status(201).json(item);

    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  async getByCart(req, res) {
    try {
      const items = await CartItemService.getItemsByCart(req.params.cart_id);
      return res.json(items);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async update(req, res) {
    try {
      const updated = await CartItemService.updateItem(req.params.id, req.body);
      return res.json(updated);
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  async remove(req, res) {
    try {
      await CartItemService.removeItem(req.params.id);
      return res.json({ message: "Cart item deleted" });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
}

export default new CartItemController();
