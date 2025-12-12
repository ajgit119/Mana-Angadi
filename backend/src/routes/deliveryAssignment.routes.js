import { Router } from "express";
import DeliveryAssignmentController from "../controllers/deliveryAssignment.controller.js";

const router = Router();

// Create / Assign
router.post("/assign", DeliveryAssignmentController.assign);

// Get
router.get("/getall", DeliveryAssignmentController.getAll);
router.get("/order/:order_id", DeliveryAssignmentController.getByOrder);

// Status transitions
router.put("/accept/:id", DeliveryAssignmentController.accept);
router.put("/pickup/:id", DeliveryAssignmentController.pickup);
router.put("/deliver/:id", DeliveryAssignmentController.deliver);
router.put("/cancel/:id", DeliveryAssignmentController.cancel);

export default router;
