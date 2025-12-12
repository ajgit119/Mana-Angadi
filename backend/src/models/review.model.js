import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true
    },

    vendor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
      index: true
    },

    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },

    title: {
      type: String,
      default: null,
      trim: true
    },

    comment: {
      type: String,
      default: null
    },

    created_at: {
      type: Date,
      default: Date.now
    },

    updated_at: {
      type: Date,
      default: null
    }
  },
  { timestamps: false }
);

export default mongoose.model("Review", ReviewSchema);
