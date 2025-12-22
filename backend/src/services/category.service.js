import Category from "../models/category.model.js";
import Product from "../models/product.model.js"; // 🔒 for delete protection
import Subcategory from "../models/subcategory.model.js";
import { AppError } from "../utils/AppError.js";
import * as fs from "fs";
import path from "path";

class CategoryService {
  async create(data) {
    return await Category.create(data);
  }

  async findAll() {
    return await Category.find();
  }

  async findById(id) {
    return await Category.findById(id);
  }

  // ⭐ UPDATED UPDATE METHOD (same style as updateUserService)
  async update(id, data, newImagePath = null) {
    const category = await Category.findById(id);
    if (!category) throw new Error("Category not found");

    // If new image uploaded → delete old + replace
    if (newImagePath) {
      if (category.image_url) {
        const oldPath = path.join(process.cwd(), category.image_url);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      category.image_url = newImagePath;
    }

    // Merge other fields
    Object.assign(category, data);

    await category.save();
    return category;
  }

   // ⭐ DELETE method with reference protection + image removal
//   async delete(id) {
//     const category = await Category.findById(id);
//     if (!category) {
//       throw new Error("Category not found");
//     }

//     // 1️⃣ BLOCK IF SUBCATEGORIES EXIST
//     const subCount = await Subcategory.countDocuments({
//       category: id, // IMPORTANT: match subcategory schema
//     });

//     if (subCount > 0) {
//       throw new Error(
//         `Cannot delete category — it has ${subCount} subcategories`
//       );
//     }

//     // 2️⃣ BLOCK IF PRODUCTS EXIST
//     const productCount = await Product.countDocuments({
//       category: id, // IMPORTANT: match product schema
//     });

//     if (productCount > 0) {
//       throw new Error(
//         `Cannot delete category — it is used by ${productCount} products`
//       );
//     }

//     // 3️⃣ IMAGE CLEANUP (SAFE)
//     if (category.image_url) {
//       const imgPath = path.join(process.cwd(), category.image_url);
//       if (fs.existsSync(imgPath)) {
//         fs.unlinkSync(imgPath);
//       }
//     }

//     // 4️⃣ DELETE CATEGORY
//     await Category.deleteOne({ _id: id });

//     return true;
//   }
// }

async delete(categoryId) {
    // 🔒 1. BLOCK IF SUBCATEGORIES EXIST
    const subCount = await Subcategory.countDocuments({
      categoryId,
    });

    if (subCount > 0) {
      throw new Error(
        `Cannot delete category — it has ${subCount} subcategories`
      );
    }

    // 🔒 2. BLOCK IF PRODUCTS EXIST
    const productCount = await Product.countDocuments({
      category: categoryId,
    });

    if (productCount > 0) {
      throw new Error(
        `Cannot delete category — it is used by ${productCount} products`
      );
    }

    // 🧹 3. DELETE CATEGORY (NO EXTRA CHECKS)
    const category = await Category.findById(categoryId);

    if (!category) {
      // IMPORTANT: still allow idempotent delete
      return true;
    }

    // 🖼️ Image cleanup (safe)
    if (category.image_url) {
      const imgPath = path.join(process.cwd(), category.image_url);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    await Category.deleteOne({ _id: categoryId });
    return true;
  }
}
export default new CategoryService();
