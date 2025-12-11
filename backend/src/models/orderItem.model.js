import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema(
  {
    order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },

    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    variant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
    },

    // Snapshot fields
    product_name: { type: String, required: true },
    variant_title: { type: String, required: true },
    unit: { type: String, default: null },
    quantity_value: { type: Number, default: null },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unit_price: {
      type: Number,
      required: true, // snapshot price
    },

    total_price: {
      type: Number,
      required: true,
    },

    notes: {
      type: String,
      default: null,
    }
  },
  { timestamps: true }
);

export default mongoose.model("OrderItem", OrderItemSchema);
