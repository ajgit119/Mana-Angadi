import { Router } from "express";
import ReviewMediaController from "../controllers/reviewMedia.controller.js";
import { uploadTo } from "../middlewares/upload.js";

const router = Router();

// Upload multiple media files for a review
const uploadReviewMedia = uploadTo("review-media", "review",true);

router.post(
  "/upload",
  uploadReviewMedia.array("media", 10), // up to 10 files
  ReviewMediaController.uploadMedia
);

// Get media for a specific review
router.get("/review/:review_id", ReviewMediaController.getByReview);

// Delete a specific media file
router.delete("/delete/:id", ReviewMediaController.deleteMedia);

export default router;
