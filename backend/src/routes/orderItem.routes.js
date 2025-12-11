import { Router } from "express";
import OrderItemController from "../controllers/orderItem.controller.js";

const router = Router();

router.post("/create", OrderItemController.create);
router.get("/getall", OrderItemController.getAll);
router.get("/order/:order_id", OrderItemController.getByOrder);
router.get("/getby/:id", OrderItemController.getOne);
router.put("/update/:id", OrderItemController.update);
router.delete("/delete/:id", OrderItemController.remove);

export default router;
