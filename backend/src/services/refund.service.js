import Refund from "../models/refund.model.js";

class RefundService {
  async createRefund(data) {
    return await Refund.create(data);
  }

  async getAllRefunds(filter = {}) {
    return await Refund.find(filter)
      .populate("payment_id")
      .populate("order_id");
  }

  async getRefundById(id) {
    return await Refund.findById(id)
      .populate("payment_id")
      .populate("order_id");
  }

  async updateRefund(id, data) {
    return await Refund.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteRefund(id) {
    return await Refund.findByIdAndDelete(id);
  }

  // Process refund: set gateway id, status and processed_at (atomic-ish)
  async markProcessed(id, gateway_refund_id = null) {
    const refund = await Refund.findById(id);
    if (!refund) throw new Error("Refund not found");

    refund.status = "PROCESSED";
    refund.gateway_refund_id = gateway_refund_id;
    refund.processed_at = new Date();

    await refund.save();
    return refund;
  }

  async markFailed(id, reason = null) {
    const refund = await Refund.findById(id);
    if (!refund) throw new Error("Refund not found");

    refund.status = "FAILED";
    if (reason) refund.reason = reason;
    refund.processed_at = new Date();

    await refund.save();
    return refund;
  }
}

export default new RefundService();
