// // services/product.service.js
// import Product from "../models/product.model.js";

// class ProductService {
//   async createProduct(data) {
//     return await Product.create(data);
//   }

//   async getAllProducts(filter = {}) {
//     return await Product.find(filter)
//       .populate("store_id")
//       .populate("category_id")
//       .populate("subcategory_id")
//       .populate("approved_by");
//   }

//   async getProductById(id) {
//     return await Product.findById(id)
//       .populate("store_id")
//       .populate("category_id")
//       .populate("subcategory_id")
//       .populate("approved_by");
//   }

//   async updateProduct(id, data) {
//     return await Product.findByIdAndUpdate(id, data, { new: true });
//   }

//   async deleteProduct(id) {
//     return await Product.findByIdAndDelete(id);
//   }
// }

// export default new ProductService();


import Product from "../models/product.model.js";

class ProductService {
  format(product) {
    if (!product) return null;

    return {
      id: product._id,
      name: product.name,
      description: product.description,
      sku: product.sku,
      base_price: product.base_price,
      image_urls: product.image_urls,
      is_active: product.is_active,
      approval_status: product.approval_status,
      approved_at: product.approved_at,

      store: product.store_id
        ? { id: product.store_id._id, name: product.store_id.name }
        : null,

      category: product.category_id
        ? { id: product.category_id._id, name: product.category_id.name }
        : null,

      subcategory: product.subcategory_id
        ? { id: product.subcategory_id._id, name: product.subcategory_id.name }
        : null,

      created_at: product.created_at,
      updated_at: product.updated_at,
    };
  }

  async getAllProducts() {
    const products = await Product.find()
      .populate("store_id", "name")
      .populate("category_id", "name")
      .populate("subcategory_id", "name")
      .lean();

    return products.map((p) => this.format(p));
  }

  async getProductById(id) {
    const product = await Product.findById(id)
      .populate("store_id", "name")
      .populate("category_id", "name")
      .populate("subcategory_id", "name")
      .lean();

    return this.format(product);
  }

  async createProduct(data) {
    const product = await Product.create(data);
    return this.getProductById(product._id);
  }

  async updateProduct(id, data) {
    await Product.findByIdAndUpdate(id, data);
    return this.getProductById(id);
  }

  async deleteProduct(id) {
    return await Product.findByIdAndDelete(id);
  }
}

export default new ProductService();
