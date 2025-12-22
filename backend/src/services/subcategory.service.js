import Subcategory from "../models/subcategory.model.js";
import * as fs from "fs";
import path from "path";

class SubcategoryService {
  async create(data) {
    return await Subcategory.create(data);
  }

  async findAll() {
    return await Subcategory.find().populate("category_id");
  }

  async findById(id) {
    return await Subcategory.findById(id).populate("category_id");
  }

  async findByCategory(category_id) {
    return await Subcategory.find({ category_id });
  }

  // ⭐ UPDATED UPDATE METHOD (same style as user update)
  async update(id, data, newImagePath = null) {
    const sub = await Subcategory.findById(id);
    if (!sub) throw new Error("Subcategory not found");

    if (newImagePath) {
      if (sub.image_url) {
        const oldPath = path.join(process.cwd(), sub.image_url);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      sub.image_url = newImagePath;
    }

    Object.assign(sub, data);

    await sub.save();
    return sub;
  }

  //   // ⭐ Delete + remove image
  //   async delete(id) {
  //     const sub = await Subcategory.findById(id);
  //     if (!sub) throw new Error("Subcategory not found");

  //     if (sub.image_url) {
  //       const imgPath = path.join(process.cwd(), sub.image_url);
  //       if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  //     }

  //     return await Subcategory.findByIdAndDelete(id);
  //   }
  // }
  // ⭐ Delete only if NOT referenced anywhere
  async delete(id) {
    // 1️⃣ Find the subcategory
    const sub = await Subcategory.findById(id);
    if (!sub) throw new Error("Subcategory not found");

    // 2️⃣ Check reference usage in Products
    const productCount = await Product.countDocuments({ subcategory_id: id });

    if (productCount > 0) {
      throw new Error(
        `Cannot delete subcategory — it is linked to ${productCount} products`
      );
    }

    // 3️⃣ Delete image if exists
    if (sub.image_url) {
      const imgPath = path.join(process.cwd(), sub.image_url);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    // 4️⃣ Delete the record
    return await Subcategory.findByIdAndDelete(id);
  }
}

export default new SubcategoryService();
