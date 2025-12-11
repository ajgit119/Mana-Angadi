import { Router } from "express";
import VariantController from "../controllers/productVariant.controller.js";

const router = Router();

router.post("/create", VariantController.create);
router.get("/product/:product_id", VariantController.getByProduct); // getall variants for a product
router.get("/getby/:id", VariantController.getOne);
router.put("/update/:id", VariantController.update);
router.delete("/delete/:id", VariantController.remove);

export default router;
