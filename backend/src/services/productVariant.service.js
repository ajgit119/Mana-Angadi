import ProductVariant from "../models/productVariant.model.js";

class VariantService {
  async createVariant(data) {
    return await ProductVariant.create(data);
  }
  
  
  async getVariantsByProduct(product_id) {
    return await ProductVariant.find({ product_id });
  }

  async getVariantById(id) {
    return await ProductVariant.findById(id);
  }

  async updateVariant(id, data) {
    return await ProductVariant.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteVariant(id) {
    return await ProductVariant.findByIdAndDelete(id);
  }
}

export default new VariantService();
