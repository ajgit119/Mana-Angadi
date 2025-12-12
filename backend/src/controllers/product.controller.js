// // controllers/product.controller.js
// import ProductService from "../services/product.service.js";

// class ProductController {
//   async create(req, res) {
//     try {
//       const data = req.body;

//       // MULTIPLE UPLOADED IMAGES
//       if (req.files && req.files.length > 0) {
//         data.image_urls = req.files.map(
//           (file) => `/uploads/products/${file.filename}`
//         );
//       }

//       const product = await ProductService.createProduct(data);
//       return res.status(201).json(product);
//     } catch (err) {
//       return res.status(400).json({ error: err.message });
//     }
//   }


//   async getAll(req, res) {
//     try {
//       const products = await ProductService.getAllProducts();
//       return res.json(products);
//     } catch (err) {
//       return res.status(500).json({ error: err.message });
//     }
//   }

//   async getOne(req, res) {
//     try {
//       const product = await ProductService.getProductById(req.params.id);
//       if (!product) return res.status(404).json({ message: "Product not found" });

//       return res.json(product);
//     } catch (err) {
//       return res.status(500).json({ error: err.message });
//     }
//   }

//    async update(req, res) {
//     try {
//       const data = req.body;

//       if (req.files && req.files.length > 0) {
//         data.image_urls = req.files.map(
//           (file) => `/uploads/products/${file.filename}`
//         );
//       }

//       const product = await ProductService.updateProduct(req.params.id, data);
//       if (!product)
//         return res.status(404).json({ message: "Product not found" });

//       return res.json(product);
//     } catch (err) {
//       return res.status(400).json({ error: err.message });
//     }
//   }

//   async remove(req, res) {
//     try {
//       const product = await ProductService.deleteProduct(req.params.id);
//       if (!product) return res.status(404).json({ message: "Product not found" });

//       return res.json({ message: "Product deleted" });
//     } catch (err) {
//       return res.status(500).json({ error: err.message });
//     }
//   }
// }

// export default new ProductController();


import ProductService from "../services/product.service.js";

class ProductController {

  async create(req, res) {
    try {
      const data = req.body;

      if (req.files?.length > 0) {
        data.image_urls = req.files.map(
          (file) => `/uploads/products/${file.filename}`
        );
      }

      const product = await ProductService.createProduct(data);
      return res.status(201).json({ success: true, product });

    } catch (err) {
      return res.status(400).json({ success: false, error: err.message });
    }
  }

  async getAll(req, res) {
    try {
      const products = await ProductService.getAllProducts();
      return res.json({ success: true, products });

    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  async getOne(req, res) {
    try {
      const product = await ProductService.getProductById(req.params.id);

      if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }

      return res.json({ success: true, product });

    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  async update(req, res) {
    try {
      const data = req.body;

      if (req.files?.length > 0) {
        data.image_urls = req.files.map(
          (file) => `/uploads/products/${file.filename}`
        );
      }

      const product = await ProductService.updateProduct(req.params.id, data);

      if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }

      return res.json({ success: true, product });

    } catch (err) {
      return res.status(400).json({ success: false, error: err.message });
    }
  }

  async remove(req, res) {
    try {
      const deleted = await ProductService.deleteProduct(req.params.id);

      if (!deleted) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }

      return res.json({ success: true, message: "Product deleted" });

    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }
}

export default new ProductController();
