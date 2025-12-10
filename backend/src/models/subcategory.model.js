import mongoose from "mongoose";

const SubcategorySchema = new mongoose.Schema(
  {
    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    name: { type: String, required: true },
    description: { type: String, default: null },
    is_active: { type: Boolean, default: true },
    image_url: { type: String, default: null },
  },
  { timestamps: true }
);

const Subcategory = mongoose.model("Subcategory", SubcategorySchema);
export default Subcategory;
