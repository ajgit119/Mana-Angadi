import mongoose from "mongoose";

const ProductVariantSchema = new mongoose.Schema(
  {
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    unit: {
      type: String, // kg, gm, ml, piece
      required: false,
    },

    quantity_value: {
      type: Number, 
      default: null,
    },

    sku: {
      type: String,
      required: true,
      trim: true,
      unique: false, 
    },

    base_price: {
      type: Number,
      required: true,
    },

    mrp: {
      type: Number,
      default: null,
    },

    is_active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// ⭐ SKU per product must be unique
ProductVariantSchema.index(
  { product_id: 1, sku: 1 },
  { unique: true }
);

const ProductVariant = mongoose.model("ProductVariant", ProductVariantSchema);
export default ProductVariant;
