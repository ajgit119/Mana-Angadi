import mongoose from "mongoose";
import ReviewService from "../services/review.service.js";

const isValid = id => mongoose.Types.ObjectId.isValid(id);

class ReviewController {

  async create(req, res) {
    try {
      const { user_id, order_id, vendor_id, rating } = req.body;

      if (!user_id || !order_id || !vendor_id || !rating) {
        return res.status(400).json({
          success: false,
          message: "user_id, order_id, vendor_id, and rating are required"
        });
      }

      if (!isValid(user_id) || !isValid(order_id) || !isValid(vendor_id)) {
        return res.status(400).json({ success: false, message: "Invalid IDs provided" });
      }

      const review = await ReviewService.createReview(req.body);

      return res.status(201).json({ success: true, review });

    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  async getAll(req, res) {
    const reviews = await ReviewService.getAllReviews();
    return res.json({ success: true, total: reviews.length, reviews });
  }

  async getById(req, res) {
    const { id } = req.params;

    if (!isValid(id)) return res.status(400).json({ success: false, message: "Invalid review ID" });

    const review = await ReviewService.getReviewById(id);

    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    return res.json({ success: true, review });
  }

  async update(req, res) {
    const { id } = req.params;

    if (!isValid(id)) return res.status(400).json({ success: false, message: "Invalid review ID" });

    const updated = await ReviewService.updateReview(id, req.body);

    return res.json({ success: true, review: updated });
  }

  async delete(req, res) {
    const { id } = req.params;

    if (!isValid(id)) return res.status(400).json({ success: false, message: "Invalid review ID" });

    const deleted = await ReviewService.deleteReview(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    return res.json({ success: true, message: "Review deleted successfully" });
  }

  async getProductReviews(req, res) {
    const { product_id } = req.params;

    const reviews = await ReviewService.getProductReviews(product_id);
    return res.json({ success: true, total: reviews.length, reviews });
  }

  async getVendorReviews(req, res) {
    const { vendor_id } = req.params;

    const reviews = await ReviewService.getVendorReviews(vendor_id);
    return res.json({ success: true, total: reviews.length, reviews });
  }

  async getUserReviews(req, res) {
    const { user_id } = req.params;

    const reviews = await ReviewService.getUserReviews(user_id);
    return res.json({ success: true, total: reviews.length, reviews });
  }
}

export default new ReviewController();
