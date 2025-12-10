import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    actorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    action: { type: String }, // APPROVE_VENDOR, BLOCK_USER, etc.

    entityType: { type: String }, // User, VendorProfile, Order
    entityId: { type: mongoose.Schema.Types.ObjectId },

    details: { type: Object },
  },
  { timestamps: true }
);

export default mongoose.model("ActivityLog", activityLogSchema);
