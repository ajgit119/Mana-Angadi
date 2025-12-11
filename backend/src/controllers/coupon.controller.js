import mongoose from "mongoose";
import CouponService from "../services/coupon.service.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

class CouponController {

  // CREATE
  async create(req, res) {
    try {
      const {
        code,
        discount_type,
        discount_value,
        valid_from,
        valid_to
      } = req.body;

      if (!code || !discount_type || !discount_value || !valid_from || !valid_to) {
        return res.status(400).json({ success: false, message: "Missing required fields" });
      }

      const exists = await CouponService.getCouponByCode(code);
      if (exists) {
        return res.status(400).json({ success: false, message: "Coupon code already exists" });
      }

      if (new Date(valid_from) >= new Date(valid_to)) {
        return res.status(400).json({ success: false, message: "valid_from must be earlier than valid_to" });
      }

      const coupon = await CouponService.createCoupon(req.body);

      return res.status(201).json({ success: true, coupon });

    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  // GET ALL
  async getAll(req, res) {
    const coupons = await CouponService.getAllCoupons();
    return res.json({ success: true, total: coupons.length, coupons });
  }

  // GET BY ID
  async getById(req, res) {
    const { id } = req.params;

    if (!isValidId(id)) return res.status(400).json({ success: false, message: "Invalid ID" });

    const coupon = await CouponService.getCouponById(id);
    if (!coupon) return res.status(404).json({ success: false, message: "Coupon not found" });

    return res.json({ success: true, coupon });
  }

  // UPDATE
  async update(req, res) {
    const { id } = req.params;

    if (!isValidId(id)) return res.status(400).json({ success: false, message: "Invalid ID" });

    const updated = await CouponService.updateCoupon(id, req.body);

    if (!updated) {
      return res.status(404).json({ success: false, message: "Coupon not found" });
    }

    return res.json({ success: true, coupon: updated });
  }

  // DELETE
  async delete(req, res) {
    const { id } = req.params;

    if (!isValidId(id)) return res.status(400).json({ success: false, message: "Invalid ID" });

    const del = await CouponService.deleteCoupon(id);

    if (!del) {
      return res.status(404).json({ success: false, message: "Coupon not found" });
    }

    return res.json({ success: true, message: "Coupon deleted" });
  }

  // VALIDATE COUPON (for checkout)
  async validate(req, res) {
    try {
      const { code, user_id, order_amount, vendor_id } = req.body;

      if (!code) {
        return res.status(400).json({ success: false, message: "Coupon code required" });
      }

      const coupon = await CouponService.getCouponByCode(code);

      if (!coupon) {
        return res.status(404).json({ success: false, message: "Invalid coupon code" });
      }

      // ACTIVE CHECK
      if (!coupon.is_active) {
        return res.status(400).json({ success: false, message: "Coupon inactive" });
      }

      const now = new Date();

      // DATE VALIDITY
      if (now < coupon.valid_from || now > coupon.valid_to) {
        return res.status(400).json({ success: false, message: "Coupon expired or not active yet" });
      }

      // MIN ORDER CHECK
      if (coupon.min_order_amount && order_amount < coupon.min_order_amount) {
        return res.status(400).json({
          success: false,
          message: `Minimum order amount is ${coupon.min_order_amount}`
        });
      }

      // VENDOR-SPECIFIC CHECK
      if (coupon.applicable_vendor_id && coupon.applicable_vendor_id.toString() !== vendor_id) {
        return res.status(400).json({
          success: false,
          message: "Coupon not valid for this vendor"
        });
      }

      return res.json({ success: true, coupon });

    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }
}

export default new CouponController();
