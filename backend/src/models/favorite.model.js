// import mongoose from "mongoose";

// const FavoriteSchema = new mongoose.Schema(
//   {
//     user_id: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },

//     vendor_id: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Vendor",
//       default: null,
//     },

//     product_id: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Product",
//       default: null,
//     },

//     created_at: {
//       type: Date,
//       default: Date.now,
//     }
//   },
//   { timestamps: false }
// );

// export default mongoose.model("Favorite", FavoriteSchema);

import mongoose from "mongoose";

const FavoriteSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // ensures only one doc per user
    },

    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      }
    ],

    vendors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Vendor",
      }
    ],

    created_at: {
      type: Date,
      default: Date.now,
    }
  },
  { timestamps: false }
);

export default mongoose.model("Favorite", FavoriteSchema);
