import mongoose from "mongoose";

const DeliveryTrackingSchema = new mongoose.Schema(
  {
    order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true,
      index: true
    },

    delivery_assignment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryAssignment",
      required: true
    },

    delivery_partner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryPartner",
      required: true
    },

    current_status: {
      type: String,
      enum: ["ASSIGNED", "ACCEPTED", "PICKED_UP", "COMPLETED", "CANCELLED"],
      default: "ASSIGNED"
    },

    timeline: [
      {
        event: { type: String, required: true },
        notes: { type: String, default: null },
        timestamp: { type: Date, default: Date.now }
      }
    ],

    live_location: {
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      last_update: { type: Date, default: null }
    },

    updated_at: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

export default mongoose.model("DeliveryTracking", DeliveryTrackingSchema);
