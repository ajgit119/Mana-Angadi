import { Router } from "express";
import DeliveryEventController from "../controllers/deliveryEvent.controller.js";

const router = Router();

router.post("/create", DeliveryEventController.create);
router.get("/getall", DeliveryEventController.getAll);
router.get("/assignment/:assignment_id", DeliveryEventController.getByAssignment);

export default router;
