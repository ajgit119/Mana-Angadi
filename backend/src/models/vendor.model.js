import mongoose from "mongoose";

const VendorSchema = new mongoose.Schema(
  {
    owner_user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: null,
    },

    type: {
      type: String,
      default: null,
    },

    logo_url: {
      type: String,
      default: null,
    },

    is_active: {
      type: Boolean,
      default: true,
    }
  },
  { timestamps: true }
);

export default mongoose.model("Vendor", VendorSchema);
