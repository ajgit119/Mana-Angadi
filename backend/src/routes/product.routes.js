// routes/product.routes.js
import { Router } from "express";
import ProductController from "../controllers/product.controller.js";
import { uploadTo } from "../middlewares/upload.js;";

const router = Router();

// Multiple images upload support
const uploadProductImages = uploadTo("products", "product");


// CRUD endpoints
router.post("/create", uploadProductImages.array("images", 10),ProductController.create);
router.get("/getall", ProductController.getAll);
router.get("/getby/:id", ProductController.getOne);
router.put("/update/:id", uploadProductImages.array("images", 10),ProductController.update);
router.delete("/delete/:id", ProductController.remove);

export default router;
