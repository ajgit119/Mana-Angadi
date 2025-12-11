import mongoose from "mongoose";

const DeliveryPartnerSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
      unique: true, // one user = one delivery agent
    },

    vehicle_type: {
      type: String,
      required: true,
      trim: true,
    },

    vehicle_number: {
      type: String,
      default: null,
      trim: true,
    },

    is_active: {
      type: Boolean,
      default: true,
    },

    current_latitude: {
      type: Number,
      default: null,
    },

    current_longitude: {
      type: Number,
      default: null,
    },

    last_location_updated_at: {
      type: Date,
      default: null,
    }
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

export default mongoose.model("DeliveryPartner", DeliveryPartnerSchema);
