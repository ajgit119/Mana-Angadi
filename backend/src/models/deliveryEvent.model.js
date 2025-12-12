import mongoose from "mongoose";

const DeliveryEventSchema = new mongoose.Schema(
  {
    delivery_assignment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryAssignment",
      required: true,
      index: true
    },

    event_type: {
      type: String,
      enum: ["LOCATION_UPDATE", "STATUS_UPDATE", "INFO", "WARNING", "ERROR"],
      required: true
    },

    status: {
      type: String,
      default: null
    },

    latitude: {
      type: Number,
      default: null
    },

    longitude: {
      type: Number,
      default: null
    },

    notes: {
      type: String,
      default: null
    },

    created_at: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: false }
);

export default mongoose.model("DeliveryEvent", DeliveryEventSchema);
