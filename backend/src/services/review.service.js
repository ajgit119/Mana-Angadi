import Review from "../models/review.model.js";

class ReviewService {
  async createReview(data) {
    return await Review.create(data);
  }

  async getAllReviews(filter = {}) {
    return await Review.find(filter)
      .populate("user_id")
      .populate("order_id")
      .populate("vendor_id")
      .populate("product_id");
  }

  async getReviewById(id) {
    return await Review.findById(id)
      .populate("user_id")
      .populate("order_id")
      .populate("vendor_id")
      .populate("product_id");
  }

  async updateReview(id, data) {
    data.updated_at = new Date();
    return await Review.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteReview(id) {
    return await Review.findByIdAndDelete(id);
  }

  async getProductReviews(product_id) {
    return await Review.find({ product_id }).populate("user_id");
  }

  async getVendorReviews(vendor_id) {
    return await Review.find({ vendor_id }).populate("user_id");
  }

  async getUserReviews(user_id) {
    return await Review.find({ user_id });
  }
}

export default new ReviewService();
