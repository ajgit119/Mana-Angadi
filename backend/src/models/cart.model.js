import mongoose from "mongoose";

const CartSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    vendor_outlet_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VendorOutlet",
      required: true,
    }
  },
  { timestamps: true }
);

export default mongoose.model("Cart", CartSchema);
