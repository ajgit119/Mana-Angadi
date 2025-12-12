import ReviewMedia from "../models/reviewMedia.model.js";

class ReviewMediaService {
  async addMedia(data) {
    return await ReviewMedia.create(data);
  }

  async getMediaByReview(review_id) {
    return await ReviewMedia.find({ review_id });
  }

  async deleteMedia(id) {
    return await ReviewMedia.findByIdAndDelete(id);
  }

  async deleteAllForReview(review_id) {
    return await ReviewMedia.deleteMany({ review_id });
  }
}

export default new ReviewMediaService();
