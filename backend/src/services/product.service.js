// services/product.service.js
import Product from "../models/product.model.js";

class ProductService {
  async createProduct(data) {
    return await Product.create(data);
  }

  async getAllProducts(filter = {}) {
    return await Product.find(filter)
      .populate("store_id")
      .populate("category_id")
      .populate("subcategory_id")
      .populate("approved_by");
  }

  async getProductById(id) {
    return await Product.findById(id)
      .populate("store_id")
      .populate("category_id")
      .populate("subcategory_id")
      .populate("approved_by");
  }

  async updateProduct(id, data) {
    return await Product.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteProduct(id) {
    return await Product.findByIdAndDelete(id);
  }
}

export default new ProductService();
