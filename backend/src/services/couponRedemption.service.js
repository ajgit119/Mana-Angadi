import CouponRedemption from "../models/couponRedemption.model.js";

class CouponRedemptionService {

  async recordRedemption(data) {
    return await CouponRedemption.create(data);
  }

  async getByOrder(order_id) {
    return await CouponRedemption.findOne({ order_id })
      .populate("coupon_id")
      .populate("user_id");
  }

  async getAllByCoupon(coupon_id) {
    return await CouponRedemption.find({ coupon_id })
      .populate("user_id")
      .populate("order_id");
  }

  async getAllByUser(user_id) {
    return await CouponRedemption.find({ user_id })
      .populate("coupon_id")
      .populate("order_id");
  }

  async getTotalUsage(coupon_id) {
    return await CouponRedemption.countDocuments({ coupon_id });
  }

  async getUserUsage(coupon_id, user_id) {
    return await CouponRedemption.countDocuments({ coupon_id, user_id });
  }

  async deleteRedemption(id) {
    return await CouponRedemption.findByIdAndDelete(id);
  }

  async getAll() {
    return await CouponRedemption.find()
      .populate("coupon_id")
      .populate("user_id")
      .populate("order_id");
  }
}

export default new CouponRedemptionService();
