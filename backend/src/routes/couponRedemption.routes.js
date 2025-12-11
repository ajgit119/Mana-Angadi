import { Router } from "express";
import CouponRedemptionController from "../controllers/couponRedemption.controller.js";

const router = Router();

router.post("/create", CouponRedemptionController.create);
router.get("/getall", CouponRedemptionController.getAll);

router.get("/order/:order_id", CouponRedemptionController.getByOrder);
router.get("/coupon/:coupon_id", CouponRedemptionController.getByCoupon);
router.get("/user/:user_id", CouponRedemptionController.getByUser);

router.delete("/delete/:id", CouponRedemptionController.remove);

export default router;
