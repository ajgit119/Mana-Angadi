import mongoose from "mongoose";

const ReviewMediaSchema = new mongoose.Schema(
  {
    review_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
      required: true,
      index: true
    },

    media_url: {
      type: String,
      required: true
    },

    media_type: {
      type: String,
      enum: ["image", "video"],
      required: true
    },

    created_at: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: false }
);

export default mongoose.model("ReviewMedia", ReviewMediaSchema);
