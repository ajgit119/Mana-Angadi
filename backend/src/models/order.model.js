import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    order_number: { type: String, required: true, unique: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    store_id: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
    address_id: { type: mongoose.Schema.Types.ObjectId, ref: "Address", required: true },

    subtotal_amount: { type: Number, required: true },
    tax_amount: { type: Number, required: true },
    delivery_fee: { type: Number, required: true },
    discount_amount: { type: Number, required: true },
    total_amount: { type: Number, required: true },

    payment_status: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "PENDING",
    },

    order_status: {
      type: String,
      enum: [
        "PENDING",
        "ACCEPTED",
        "PREPARING",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "COMPLETED",
        "CANCELLED",
      ],
      default: "PENDING",
    },

    scheduled_delivery_at: { type: Date, default: null },
    is_subscription_order: { type: Boolean, default: false },
    eta_minutes: { type: Number, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);
