import { Router } from "express";
import SubcategoryController from "../controllers/subcategory.controller.js";
import { uploadTo } from "../middlewares/upload.js";

const router = Router();

router.post("/create", uploadTo("subcategory-images", "subcategory").single("image"),SubcategoryController.create);
router.get("/getall", SubcategoryController.getAll);
router.get("/getby/:id", SubcategoryController.getOne);
router.get("/category/:category_id", SubcategoryController.getByCategory);
router.put("/update/:id",uploadTo("subcategory-images", "subcategory").single("image"), SubcategoryController.update);
router.delete("/delete/:id", SubcategoryController.delete);

export default router;
