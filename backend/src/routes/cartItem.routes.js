import { Router } from "express";
import CartItemController from "../controllers/cartItem.controller.js";

const router = Router();

router.post("/add", CartItemController.add);
router.get("/cart/:cart_id", CartItemController.getByCart);
router.put("/update/:id", CartItemController.update);
router.delete("/delete/:id", CartItemController.remove);

export default router;
