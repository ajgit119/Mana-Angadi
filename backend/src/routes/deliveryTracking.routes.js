import { Router } from "express";
import DeliveryTrackingController from "../controllers/deliveryTracking.controller.js";

const router = Router();

router.get("/track/:order_id", DeliveryTrackingController.trackOrder);

export default router;
