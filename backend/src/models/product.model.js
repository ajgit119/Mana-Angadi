// models/product.model.js
import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    store_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
    },

    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    subcategory_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subcategory",
      default: null,
    },

    name: { type: String, required: true },
    description: { type: String, default: null },
    sku: { type: String, default: null },

    base_price: { type: Number, required: true },

    image_urls: {
      type: [String], // array of image URLs
      default: [],
    },

    is_active: { type: Boolean, default: true },

    approval_status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },

    approved_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // ✔ SUPER ADMIN / ADMIN ARE USERS
      default: null,
    },

    approved_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

const Product = mongoose.model("Product", ProductSchema);

export default Product;
