import mongoose from "mongoose";
import CouponRedemptionService from "../services/couponRedemption.service.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

class CouponRedemptionController {

  // Record redemption after successful order placement
  async create(req, res) {
    try {
      const { coupon_id, user_id, order_id, discount_amount } = req.body;

      if (!coupon_id || !user_id || !order_id || discount_amount == null) {
        return res.status(400).json({ success: false, message: "All fields are required" });
      }

      if (!isValidId(coupon_id) || !isValidId(user_id) || !isValidId(order_id)) {
        return res.status(400).json({ success: false, message: "Invalid IDs" });
      }

      const redemption = await CouponRedemptionService.recordRedemption({
        coupon_id,
        user_id,
        order_id,
        discount_amount
      });

      return res.status(201).json({ success: true, redemption });

    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  // Get all redemptions
  async getAll(req, res) {
    const redemptions = await CouponRedemptionService.getAll();
    return res.json({ success: true, total: redemptions.length, redemptions });
  }

  // Get redemption for a specific order
  async getByOrder(req, res) {
    const { order_id } = req.params;

    if (!isValidId(order_id)) {
      return res.status(400).json({ success: false, message: "Invalid order_id" });
    }

    const redemption = await CouponRedemptionService.getByOrder(order_id);

    return res.json({ success: true, redemption });
  }

  // Get all redemptions for a coupon
  async getByCoupon(req, res) {
    const { coupon_id } = req.params;

    if (!isValidId(coupon_id)) {
      return res.status(400).json({ success: false, message: "Invalid coupon_id" });
    }

    const items = await CouponRedemptionService.getAllByCoupon(coupon_id);

    return res.json({ success: true, total: items.length, items });
  }

  // Get all redemptions for a user
  async getByUser(req, res) {
    const { user_id } = req.params;

    if (!isValidId(user_id)) {
      return res.status(400).json({ success: false, message: "Invalid user_id" });
    }

    const items = await CouponRedemptionService.getAllByUser(user_id);

    return res.json({ success: true, total: items.length, items });
  }

  // Delete redemption (admin)
  async remove(req, res) {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid id" });
    }

    const del = await CouponRedemptionService.deleteRedemption(id);

    if (!del) {
      return res.status(404).json({ success: false, message: "Record not found" });
    }

    return res.json({ success: true, message: "Redemption record deleted" });
  }
}

export default new CouponRedemptionController();
