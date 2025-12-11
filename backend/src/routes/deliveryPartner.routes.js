import { Router } from "express";
import DeliveryPartnerController from "../controllers/deliveryPartner.controller.js";

const router = Router();

router.post("/create", DeliveryPartnerController.create);
router.get("/getall", DeliveryPartnerController.getAll);
router.get("/getby/:id", DeliveryPartnerController.getById);
router.put("/update/:id", DeliveryPartnerController.update);
router.delete("/delete/:id", DeliveryPartnerController.delete);

// For real-time or periodic tracking
router.put("/update-location/:id", DeliveryPartnerController.updateLocation);

export default router;
