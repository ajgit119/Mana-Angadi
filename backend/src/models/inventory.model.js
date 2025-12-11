import mongoose from "mongoose";

const InventorySchema = new mongoose.Schema(
  {
    variant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
      index: true,
    },

    vendor_outlet_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VendorOutlet",
      required: true,
      index: true,
    },

    price: { 
      type: Number,
      default: null, // null = use base_price 
    },

    mrp: { 
      type: Number,
      default: null,
    },

    current_stock: { 
      type: Number, 
      default: null, // null = unlimited
    },

    reorder_level: { 
      type: Number, 
      default: null, 
    },

    is_in_stock: { 
      type: Boolean, 
      default: true,
    }
  },
  { timestamps: true }
);

// ⭐ Each vendor outlet cannot duplicate inventory for the same variant
InventorySchema.index(
  { vendor_outlet_id: 1, variant_id: 1 },
  { unique: true }
);

const Inventory = mongoose.model("Inventory", InventorySchema);
export default Inventory;
