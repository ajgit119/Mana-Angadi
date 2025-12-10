import CategoryService from "../services/category.service.js";
import Category from "../models/category.model.js"; // ✅ FIX ADDED

class CategoryController {
  // -----------------------------
  // CREATE CATEGORY
  // -----------------------------
  async create(req, res) {
    try {
      const payload = req.body;

      // ⭐ Manual validation
      if (!payload.name || payload.name.trim() === "") {
        return res.status(400).json({ error: "Category name is required" });
      }

      if (payload.name.length < 3) {
        return res.status(400).json({ error: "Category name must be at least 3 characters long" });
      }
           // ⭐ Duplicate name check
      const exists = await Category.findOne({ name: payload.name.trim() });
      if (exists) {
        return res.status(400).json({ error: "Category name already exists" });
      }
      // ⭐ If file uploaded → assign image_url
      if (req.file) {
        payload.image_url = `/uploads/category-images/${req.file.filename}`;
      }

      const category = await CategoryService.create(payload);
      res.status(201).json(category);

    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  // -----------------------------
  // GET ALL CATEGORIES
  // -----------------------------
  async getAll(req, res) {
    const categories = await CategoryService.findAll();
    res.json(categories);
  }

  // -----------------------------
  // GET CATEGORY BY ID
  // -----------------------------
  async getOne(req, res) {
    const category = await CategoryService.findById(req.params.id);
    res.json(category);
  }

  // -----------------------------
  // UPDATE CATEGORY
  // -----------------------------
  // async update(req, res) {
  //   try {
  //     const payload = req.body;

  //     // ⭐ Manual validation for update
  //     if (payload.name && payload.name.trim() === "") {
  //       return res.status(400).json({ error: "Name cannot be empty" });
  //     }

  //     if (payload.name && payload.name.length < 3) {
  //       return res.status(400).json({ error: "Name must be at least 3 characters long" });
  //     }
  //       // ⭐ Check for duplicate name (excluding current category)
  //       const exists = await Category.findOne({
  //         name: payload.name.trim(),
  //         _id: { $ne: req.params.id } // Exclude self
  //       });

  //       if (exists) {
  //         return res.status(400).json({ error: "Category name already exists" });
  //       }
      
  //     // ⭐ If file uploaded → update image_url
  //     if (req.file) {
  //       payload.image_url = `/uploads/category-images/${req.file.filename}`;
  //     }

  //     const updated = await CategoryService.update(req.params.id, payload);
  //     res.json(updated);

  //   } catch (err) {
  //     res.status(400).json({ error: err.message });
  //   }
  // }
  async update(req, res) {
    try {
      const { id } = req.params;
      const payload = req.body;

      // -----------------------------
      // ⭐ MANUAL VALIDATION
      // -----------------------------
      if (payload.name) {
        if (payload.name.trim() === "") {
          return res.status(400).json({ error: "Name cannot be empty" });
        }

        if (payload.name.length < 3) {
          return res.status(400).json({ error: "Name must be at least 3 characters long" });
        }

        // ⭐ Duplicate name check (exclude current ID)
        const exists = await Category.findOne({
          name: payload.name.trim(),
          _id: { $ne: id }
        });

        if (exists) {
          return res.status(400).json({ error: "Category name already exists" });
        }
      }

      // -----------------------------
      // ⭐ IMAGE REPLACE LOGIC
      // -----------------------------
      let newImagePath = null;

      if (req.file) {
        newImagePath = `/uploads/category-images/${req.file.filename}`;
      }

      // -----------------------------
      // ⭐ USE SERVICE (handles delete + save)
      // -----------------------------
      const updated = await CategoryService.update(id, payload, newImagePath);

      return res.json(updated);

    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }


  // -----------------------------
  // DELETE CATEGORY
  // -----------------------------
  async delete(req, res) {
    await CategoryService.delete(req.params.id);
    res.json({ message: "Category deleted successfully" });
  }
}

export default new CategoryController();
