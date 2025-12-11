import { Router } from "express";
import RefundController from "../controllers/refund.controller.js";

const router = Router();

// public/ vendor: initiate refund (usually accessible via order/payment workflows)
router.post("/create", RefundController.create);

// admin / ops:
router.get("/getall", RefundController.getAll);
router.get("/getby/:id", RefundController.getById);
router.put("/update/:id", RefundController.update);
router.delete("/delete/:id", RefundController.remove);

// processing endpoints (should be protected — admin/gateway/webhook)
router.put("/mark-processed/:id", RefundController.markProcessed);
router.put("/mark-failed/:id", RefundController.markFailed);

export default router;



// Notes & Recommendations

// Protect endpoints: getall, mark-processed, mark-failed, delete must be admin-only. create can be triggered by order/payment workflows or customer support.

// Idempotency: Payment gateway callbacks can be retried — make markProcessed idempotent (check if already PROCESSED).

// Reconciliation: Store gateway_refund_id for reconciliation with gateway reports.

// Events / Webhooks: On processed/failed you may want to notify user / update order status (refund succeeded → update order & order_items).

// Audit: If needed, write changes to a log table (you already have order_status_history — similar pattern).

// Partial refunds: This schema supports partial refunds (amount ≤ order/payment amount). Enforce business rules in service layer if needed.