import { Router } from "express";
import OrderStatusHistoryController from "../controllers/orderStatusHistory.controller.js";

const router = Router();

router.post("/create", OrderStatusHistoryController.create);
router.get("/getall", OrderStatusHistoryController.getAll);
router.get("/order/:order_id", OrderStatusHistoryController.getByOrder);
router.get("/getby/:id", OrderStatusHistoryController.getOne);
router.delete("/delete/:id", OrderStatusHistoryController.remove);

export default router;
