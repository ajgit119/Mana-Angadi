import mongoose from "mongoose";

const PaymentMethodSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    provider: {
      type: String,
      enum: ["RAZORPAY", "STRIPE", "PAYTM"],
      required: true,
    },

    token_reference: {
      type: String,
      required: true, // token or payment method ID from provider
    },

    method_type: {
      type: String,
      enum: ["CARD", "UPI", "WALLET"],
      required: true,
    },

    last4: {
      type: String,
      default: null, // only for cards
    },

    is_default: {
      type: Boolean,
      default: false,
    }
  },
  { timestamps: true }
);

export default mongoose.model("PaymentMethod", PaymentMethodSchema);
