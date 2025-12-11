import Coupon from "../models/coupon.model.js";

class CouponService {
  async createCoupon(data) {
    return await Coupon.create(data);
  }

  async getAllCoupons() {
    return await Coupon.find().populate("applicable_vendor_id");
  }

  async getCouponById(id) {
    return await Coupon.findById(id).populate("applicable_vendor_id");
  }

  async getCouponByCode(code) {
    return await Coupon.findOne({ code: code.toUpperCase() });
  }

  async updateCoupon(id, data) {
    return await Coupon.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteCoupon(id) {
    return await Coupon.findByIdAndDelete(id);
  }
}

export default new CouponService();
