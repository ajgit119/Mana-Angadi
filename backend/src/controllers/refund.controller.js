import mongoose from "mongoose";
import RefundService from "../services/refund.service.js";

// small helper
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

class RefundController {
  // Create / initiate refund
  async create(req, res) {
    try {
      const { payment_id, order_id, amount, reason } = req.body;

      if (!payment_id || !order_id || amount == null) {
        return res.status(400).json({ success:false, message: "payment_id, order_id and amount are required" });
      }

      if (!isValidId(payment_id) || !isValidId(order_id)) {
        return res.status(400).json({ success:false, message: "Invalid payment_id or order_id" });
      }

      const parsedAmount = Number(amount);
      if (isNaN(parsedAmount) || parsedAmount < 0) {
        return res.status(400).json({ success:false, message: "amount must be a non-negative number" });
      }

      const refund = await RefundService.createRefund({
        payment_id,
        order_id,
        amount: parsedAmount,
        reason: reason || null,
        status: "INITIATED",
      });

      return res.status(201).json({ success:true, refund });

    } catch (err) {
      return res.status(400).json({ success:false, message: err.message });
    }
  }

  // Get all refunds (admin)
  async getAll(req, res) {
    try {
      const refunds = await RefundService.getAllRefunds();
      return res.json({ success:true, total: refunds.length, refunds });
    } catch (err) {
      return res.status(500).json({ success:false, message: err.message });
    }
  }

  // Get by id
  async getById(req, res) {
    try {
      const { id } = req.params;
      if (!isValidId(id)) return res.status(400).json({ success:false, message: "Invalid refund id" });

      const refund = await RefundService.getRefundById(id);
      if (!refund) return res.status(404).json({ success:false, message: "Refund not found" });

      return res.json({ success:true, refund });
    } catch (err) {
      return res.status(500).json({ success:false, message: err.message });
    }
  }

  // Update refund (limited fields)
  async update(req, res) {
    try {
      const { id } = req.params;
      if (!isValidId(id)) return res.status(400).json({ success:false, message: "Invalid refund id" });

      // only allow certain updates: amount, reason (avoid status change here)
      const { amount, reason } = req.body;
      const updatePayload = {};
      if (amount != null) {
        const parsed = Number(amount);
        if (isNaN(parsed) || parsed < 0) return res.status(400).json({ success:false, message: "Invalid amount" });
        updatePayload.amount = parsed;
      }
      if (reason !== undefined) updatePayload.reason = reason;

      const updated = await RefundService.updateRefund(id, updatePayload);
      if (!updated) return res.status(404).json({ success:false, message: "Refund not found" });

      return res.json({ success:true, refund: updated });
    } catch (err) {
      return res.status(400).json({ success:false, message: err.message });
    }
  }

  // Delete refund
  async remove(req, res) {
    try {
      const { id } = req.params;
      if (!isValidId(id)) return res.status(400).json({ success:false, message: "Invalid refund id" });

      const deleted = await RefundService.deleteRefund(id);
      if (!deleted) return res.status(404).json({ success:false, message: "Refund not found" });

      return res.json({ success:true, message: "Refund deleted" });
    } catch (err) {
      return res.status(400).json({ success:false, message: err.message });
    }
  }

  // MARK PROCESSED (called after payment gateway confirms)
  async markProcessed(req, res) {
    try {
      const { id } = req.params;
      const { gateway_refund_id } = req.body;

      if (!isValidId(id)) return res.status(400).json({ success:false, message: "Invalid refund id" });

      const updated = await RefundService.markProcessed(id, gateway_refund_id || null);
      return res.json({ success:true, refund: updated });
    } catch (err) {
      return res.status(400).json({ success:false, message: err.message });
    }
  }

  // MARK FAILED
  async markFailed(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      if (!isValidId(id)) return res.status(400).json({ success:false, message: "Invalid refund id" });

      const updated = await RefundService.markFailed(id, reason || null);
      return res.json({ success:true, refund: updated });
    } catch (err) {
      return res.status(400).json({ success:false, message: err.message });
    }
  }
}

export default new RefundController();
