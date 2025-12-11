import { Router } from "express";
import CouponController from "../controllers/coupon.controller.js";

const router = Router();

router.post("/create", CouponController.create);
router.get("/getall", CouponController.getAll);
router.get("/getby/:id", CouponController.getById);
router.put("/update/:id", CouponController.update);
router.delete("/delete/:id", CouponController.delete);

// validation before checkout
router.post("/validate", CouponController.validate);

export default router;
