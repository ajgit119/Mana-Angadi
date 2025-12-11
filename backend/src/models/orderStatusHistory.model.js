import mongoose from "mongoose";

const OrderStatusHistorySchema = new mongoose.Schema(
  {
    order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },

    old_status: {
      type: String,
      default: null,
    },

    new_status: {
      type: String,
      required: true,
    },

    changed_by_user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null, // system updates or auto-updates allowed
    },

    notes: {
      type: String,
      default: null,
    }
  },
  { timestamps: { createdAt: "changed_at", updatedAt: false } }
);

export default mongoose.model("OrderStatusHistory", OrderStatusHistorySchema);
