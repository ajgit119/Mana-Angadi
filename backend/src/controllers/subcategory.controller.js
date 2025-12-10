import SubcategoryService from "../services/subcategory.service.js";
import Subcategory from "../models/subcategory.model.js";

class SubcategoryController {
  // ------------------------------------------------
  // CREATE SUBCATEGORY
  // ------------------------------------------------
  async create(req, res) {
    try {
      const payload = req.body;

      // ⭐ Basic validation
      if (!payload.name || payload.name.trim() === "") {
        return res.status(400).json({ error: "Subcategory name is required" });
      }

      if (!payload.category_id) {
        return res.status(400).json({ error: "category_id is required" });
      }

      // ⭐ Duplicate check: name + category_id combination
      const exists = await Subcategory.findOne({
        name: payload.name.trim(),
        category_id: payload.category_id,
      });

      if (exists) {
        return res.status(400).json({
          error: "Subcategory name already exists under this category",
        });
      }

      // ⭐ Handle image upload
      if (req.file) {
        payload.image_url = `/uploads/subcategory-images/${req.file.filename}`;
      }

      const sub = await SubcategoryService.create(payload);
      res.status(201).json(sub);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  async getAll(req, res) {
    const subs = await SubcategoryService.findAll();
    res.json(subs);
  }

  async getOne(req, res) {
    const sub = await SubcategoryService.findById(req.params.id);
    res.json(sub);
  }

  async getByCategory(req, res) {
    const subs = await SubcategoryService.findByCategory(
      req.params.category_id
    );
    res.json(subs);
  }

  // ------------------------------------------------
  // UPDATE SUBCATEGORY
  // ------------------------------------------------
  // async update(req, res) {
  //   try {
  //     const payload = req.body;
  //     const { id } = req.params;

  //     // ⭐ If user tries to update the name → validate it
  //     if (payload.name) {
  //       if (payload.name.trim() === "") {
  //         return res.status(400).json({ error: "Name cannot be empty" });
  //       }

  //       // ⭐ Duplicate check for update
  //       const exists = await Subcategory.findOne({
  //         name: payload.name.trim(),
  //         category_id: payload.category_id, // must be provided or exist in DB
  //         _id: { $ne: id }, // Exclude itself
  //       });

  //       if (exists) {
  //         return res
  //           .status(400)
  //           .json({
  //             error: "Subcategory name already exists under this category",
  //           });
  //       }
  //     }

  //     // ⭐ Add new uploaded image
  //     if (req.file) {
  //       payload.image_url = `/uploads/subcategory-images/${req.file.filename}`;
  //     }

  //     const updated = await SubcategoryService.update(id, payload);
  //     res.json(updated);
  //   } catch (err) {
  //     res.status(400).json({ error: err.message });
  //   }
  // }
  async update(req, res) {
    try {
      const { id } = req.params;
      const payload = req.body;

      // -----------------------------------
      // ⭐ BASIC VALIDATION
      // -----------------------------------
      if (payload.name) {
        if (payload.name.trim() === "") {
          return res
            .status(400)
            .json({ error: "Subcategory name cannot be empty" });
        }

        if (payload.name.length < 3) {
          return res
            .status(400)
            .json({
              error: "Subcategory name must be at least 3 characters long",
            });
        }
      }

      // ⭐ Duplicate validation FIXED
      const current = await Subcategory.findById(id);

      const exists = await Subcategory.findOne({
        name: payload.name?.trim(),
        category_id: payload.category_id || current.category_id,
        _id: { $ne: id },
      });

      if (exists) {
        return res.status(400).json({
          error: "Subcategory name already exists in this category",
        });
      }

      // ⭐ Image replace logic
      let newImagePath = null;
      if (req.file) {
        newImagePath = `/uploads/subcategory-images/${req.file.filename}`;
      }

      // ⭐ Update through service
      const updated = await SubcategoryService.update(
        id,
        payload,
        newImagePath
      );

      return res.json(updated);
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  async delete(req, res) {
    await SubcategoryService.delete(req.params.id);
    res.json({ message: "Subcategory deleted successfully" });
  }
}

export default new SubcategoryController();
