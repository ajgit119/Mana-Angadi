import { Router } from "express";
import InventoryController from "../controllers/inventory.controller.js";

const router = Router();

router.post("/create", InventoryController.create);
router.get("/getall", InventoryController.getAll);
router.get("/by-variant/:variant_id", InventoryController.getByVariant);
router.get("/by-outlet/:vendor_outlet_id", InventoryController.getByOutlet);
router.put("/update/:id", InventoryController.update);
router.delete("/delete/:id", InventoryController.remove);

export default router;
