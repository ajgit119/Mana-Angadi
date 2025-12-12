import mongoose from "mongoose";
import ReviewMediaService from "../services/reviewMedia.service.js";

const isValid = id => mongoose.Types.ObjectId.isValid(id);

class ReviewMediaController {

  async uploadMedia(req, res) {
    try {
      const { review_id } = req.body;

      if (!review_id) {
        return res.status(400).json({ success: false, message: "review_id is required" });
      }

      if (!isValid(review_id)) {
        return res.status(400).json({ success: false, message: "Invalid review_id" });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ success: false, message: "No files uploaded" });
      }

      const mediaRecords = [];

      for (const file of req.files) {
        const type = file.mimetype.startsWith("video") ? "video" : "image";

        const mediaRecord = await ReviewMediaService.addMedia({
          review_id,
          media_url: `/uploads/review-media/${file.filename}`,
          media_type: type
        });

        mediaRecords.push(mediaRecord);
      }

      return res.status(201).json({
        success: true,
        message: "Media uploaded successfully",
        media: mediaRecords
      });

    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  async getByReview(req, res) {
    const { review_id } = req.params;

    const media = await ReviewMediaService.getMediaByReview(review_id);
    return res.json({ success: true, total: media.length, media });
  }

  async deleteMedia(req, res) {
    const { id } = req.params;

    const deleted = await ReviewMediaService.deleteMedia(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Media not found" });
    }

    return res.json({ success: true, message: "Media deleted successfully" });
  }
}

export default new ReviewMediaController();
