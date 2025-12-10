import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema(
  {
    order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    provider_payment_id: {
      type: String,
      default: null,  // payment id from Razorpay / Stripe / Paytm
    },

    amount: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      required: true,
      default: "INR",
    },

    status: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED", "CANCELED"],
      default: "PENDING",
    },

    payment_method: {
      type: String,
      required: true, // CARD / UPI / WALLET / NETBANKING etc
    },

    raw_response: {
      type: mongoose.Schema.Types.Mixed,
      default: null, // full provider webhook/response data
    },
  },
  { timestamps: true }
);

export default mongoose.model("Payment", PaymentSchema);
