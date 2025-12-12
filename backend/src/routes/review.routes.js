import { Router } from "express";
import ReviewController from "../controllers/review.controller.js";

const router = Router();

// CRUD
router.post("/create", ReviewController.create);
router.get("/getall", ReviewController.getAll);
router.get("/get/:id", ReviewController.getById);
router.put("/update/:id", ReviewController.update);
router.delete("/delete/:id", ReviewController.delete);

// Filters
router.get("/product/:product_id", ReviewController.getProductReviews);
router.get("/vendor/:vendor_id", ReviewController.getVendorReviews);
router.get("/user/:user_id", ReviewController.getUserReviews);

export default router;
