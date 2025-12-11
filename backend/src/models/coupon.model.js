import mongoose from "mongoose";

const CouponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: null,
    },

    discount_type: {
      type: String,
      enum: ["FLAT", "PERCENTAGE"],
      required: true,
    },

    discount_value: {
      type: Number,
      required: true,
      min: 0,
    },

    max_discount_amount: {
      type: Number,
      default: null,
    },

    min_order_amount: {
      type: Number,
      default: null,
    },

    valid_from: {
      type: Date,
      required: true,
    },

    valid_to: {
      type: Date,
      required: true,
    },

    usage_limit_global: {
      type: Number,
      default: null,
    },

    usage_limit_per_user: {
      type: Number,
      default: null,
    },

    is_active: {
      type: Boolean,
      default: true,
    },

    applicable_vendor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store", // vendor or store
      default: null,
    },

    metadata: {
      type: Object,
      default: null,
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

export default mongoose.model("Coupon", CouponSchema);
