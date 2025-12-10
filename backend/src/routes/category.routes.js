import { Router } from "express";
import CategoryController from "../controllers/category.controller.js";
import { uploadTo } from "../middlewares/upload.js";
const router = Router();

router.post("/create", uploadTo("category-images", "category").single("image"),CategoryController.create);
router.get("/getall", CategoryController.getAll);
router.get("/getby/:id", CategoryController.getOne);
router.put("/update/:id",uploadTo("category-images", "category").single("image"), CategoryController.update);
router.delete("/delete/:id", CategoryController.delete);

export default router;
