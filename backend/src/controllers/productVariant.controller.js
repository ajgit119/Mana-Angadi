import VariantService from "../services/productVariant.service.js";
import ProductVariant from "../models/productVariant.model.js";

class VariantController {
  async create(req, res) {
    try {
      const data = req.body;

      // Validation
      if (!data.title || !data.sku || !data.product_id) {
        return res.status(400).json({ error: "title, sku, product_id required" });
      }

      // Duplicate SKU check
      const existing = await ProductVariant.findOne({
        product_id: data.product_id,
        sku: data.sku.trim(),
      });

      if (existing) {
        return res.status(400).json({ error: "Variant SKU already exists for this product" });
      }

      const variant = await VariantService.createVariant(data);
      res.status(201).json(variant);

    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  async getByProduct(req, res) {
    const variants = await VariantService.getVariantsByProduct(req.params.product_id);
    res.json(variants);
  }

  async getOne(req, res) {
    const variant = await VariantService.getVariantById(req.params.id);
    res.json(variant);
  }

  async update(req, res) {
    const updated = await VariantService.updateVariant(req.params.id, req.body);
    res.json(updated);
  }

  async remove(req, res) {
    await VariantService.deleteVariant(req.params.id);
    res.json({ message: "Variant deleted" });
  }
}

export default new VariantController();
