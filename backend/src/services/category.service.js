import Category from "../models/category.model.js";
import fs from "fs";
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

  // // ⭐ DELETE method that removes image too
  // async delete(id) {
  //   const category = await Category.findById(id);
  //   if (!category) throw new Error("Category not found");

  //   if (category.image_url) {
  //     const imgPath = path.join(process.cwd(), category.image_url);
  //     if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  //   }

  //   return await Category.findByIdAndDelete(id);
  // }

   // ⭐ DELETE method with reference protection + image removal
  async delete(id) {
    // 1️⃣ Find category
    const category = await Category.findById(id);
    if (!category) throw new Error("Category not found");

    // 2️⃣ Check if subcategories exist
    const subCount = await Subcategory.countDocuments({ category_id: id });

    if (subCount > 0) {
      throw new Error(
        `Cannot delete category — it has ${subCount} subcategories`
      );
    }

    // 3️⃣ Check if products exist under this category
    const productCount = await Product.countDocuments({ category_id: id });

    if (productCount > 0) {
      throw new Error(
        `Cannot delete category — it is used by ${productCount} products`
      );
    }

    // 4️⃣ If image exists, remove it
    if (category.image_url) {
      const imgPath = path.join(process.cwd(), category.image_url);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    // 5️⃣ Delete category
    return await Category.findByIdAndDelete(id);
  }
}

export default new CategoryService();
