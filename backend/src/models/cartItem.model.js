import mongoose from "mongoose";

const CartItemSchema = new mongoose.Schema(
  {
    cart_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cart",
      required: true,
      index: true,
    },

    variant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unit_price: {
      type: Number,
      required: true,  // price snapshot at time of adding
    }
  },
  { timestamps: true }
);

// prevent duplicates: same variant cannot appear twice in one cart
CartItemSchema.index(
  { cart_id: 1, variant_id: 1 },
  { unique: true }
);

export default mongoose.model("CartItem", CartItemSchema);
