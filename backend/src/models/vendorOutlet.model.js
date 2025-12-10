import mongoose from "mongoose";

const VendorOutletSchema = new mongoose.Schema(
  {
    vendor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },

    address_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Address",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    open_time: {
      type: String,
      default: null, // Format HH:MM:SS
    },

    close_time: {
      type: String,
      default: null,
    },

    min_order_value: {
      type: Number,
      default: 0,
    },

    is_active: {
      type: Boolean,
      default: true,
    },

    delivery_radius_km: {
      type: Number,
      default: null,
    }
  },
  { timestamps: true }
);

export default mongoose.model("VendorOutlet", VendorOutletSchema);
