import mongoose from "mongoose";

const DeliveryAssignmentSchema = new mongoose.Schema(
  {
    order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true,  // ONE ACTIVE ASSIGNMENT PER ORDER
      index: true
    },

    delivery_partner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryPartner",
      required: true,
      index: true
    },

    assigned_at: {
      type: Date,
      default: Date.now
    },

    accepted_at: {
      type: Date,
      default: null
    },

    picked_up_at: {
      type: Date,
      default: null
    },

    delivered_at: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["ASSIGNED", "ACCEPTED", "PICKED_UP", "COMPLETED", "CANCELLED"],
      default: "ASSIGNED"
    },

    cancel_reason: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

export default mongoose.model("DeliveryAssignment", DeliveryAssignmentSchema);
