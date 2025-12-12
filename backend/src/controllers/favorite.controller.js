// import mongoose from "mongoose";
// import FavoriteService from "../services/favorite.service.js";
// import Favorite from "../models/favorite.model.js";

// const isValid = (id) => mongoose.Types.ObjectId.isValid(id);

// class FavoriteController {

//   // 👉 ADD TO FAVORITES
//   async add(req, res) {
//     try {
//       const { user_id, vendor_id, product_id } = req.body;

//       // 1️⃣ Required user
//       if (!user_id) {
//         return res.status(400).json({
//           success: false,
//           message: "user_id is required"
//         });
//       }

//       // 2️⃣ Ensure valid Mongo IDs
//       if (!isValid(user_id)) {
//         return res.status(400).json({ success: false, message: "Invalid user_id" });
//       }
//       if (vendor_id && !isValid(vendor_id)) {
//         return res.status(400).json({ success: false, message: "Invalid vendor_id" });
//       }
//       if (product_id && !isValid(product_id)) {
//         return res.status(400).json({ success: false, message: "Invalid product_id" });
//       }

//       // 3️⃣ Logical validation
//       if (!vendor_id && !product_id) {
//         return res.status(400).json({
//           success: false,
//           message: "Either vendor_id or product_id must be provided"
//         });
//       }

//       // 4️⃣ Prevent duplicates (controller-level)
//       const exists = await Favorite.findOne({ user_id, vendor_id, product_id });
//       if (exists) {
//         return res.status(400).json({
//           success: false,
//           message: "Already added to favorites"
//         });
//       }

//       // 5️⃣ Create new entry
//       const favorite = await FavoriteService.addFavorite(req.body);

//       return res.status(201).json({
//         success: true,
//         message: "Added to favorites",
//         favorite,
//       });

//     } catch (err) {
//       return res.status(400).json({ success: false, message: err.message });
//     }
//   }

//   // 👉 GET ALL FAVORITES FOR USER
//   async getUserFavorites(req, res) {
//     try {
//       const { user_id } = req.params;

//       if (!isValid(user_id)) {
//         return res.status(400).json({ success: false, message: "Invalid user_id" });
//       }

//       const favorites = await FavoriteService.getUserFavorites(user_id);

//       return res.json({
//         success: true,
//         total: favorites.length,
//         favorites,
//       });

//     } catch (err) {
//       return res.status(500).json({ success: false, message: err.message });
//     }
//   }

//   // 👉 DELETE BY FAVORITE ID
//   async remove(req, res) {
//     try {
//       const { id } = req.params;

//       if (!isValid(id)) {
//         return res.status(400).json({ success: false, message: "Invalid ID" });
//       }

//       const deleted = await FavoriteService.removeFavorite(id);

//       if (!deleted) {
//         return res.status(404).json({
//           success: false,
//           message: "Favorite not found",
//         });
//       }

//       return res.json({
//         success: true,
//         message: "Removed from favorites",
//       });

//     } catch (err) {
//       return res.status(500).json({ success: false, message: err.message });
//     }
//   }

//   // 👉 REMOVE BY COMBINATION (user + vendor/product)
//   async unfavorite(req, res) {
//     try {
//       const { user_id, vendor_id, product_id } = req.body;

//       const deleted = await FavoriteService.removeByFilter({ user_id, vendor_id, product_id });

//       if (!deleted) {
//         return res.status(404).json({
//           success: false,
//           message: "Favorite not found",
//         });
//       }

//       return res.json({
//         success: true,
//         message: "Removed from favorites",
//       });

//     } catch (err) {
//       return res.status(400).json({ success: false, message: err.message });
//     }
//   }
// }

// export default new FavoriteController();

import mongoose from "mongoose";
import FavoriteService from "../services/favorite.service.js";

const isValid = (id) => mongoose.Types.ObjectId.isValid(id);

class FavoriteController {

  async add(req, res) {
    try {
      const { user_id, product_id, vendor_id } = req.body;

      if (!isValid(user_id)) {
        return res.status(400).json({ success: false, message: "Invalid user_id" });
      }

      const fav = await FavoriteService.addFavorite(user_id, product_id, vendor_id);

      return res.status(201).json({
        success: true,
        message: "Favorite updated successfully",
        data: fav,
      });

    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  async getUserFavorites(req, res) {
    try {
      const { user_id } = req.params;

      if (!isValid(user_id)) {
        return res.status(400).json({ success: false, message: "Invalid user_id" });
      }

      const favorites = await FavoriteService.getUserFavorites(user_id);

      return res.json({
        success: true,
        favorites,
      });

    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async unfavorite(req, res) {
    try {
      const { user_id, product_id, vendor_id } = req.body;

      let updated;

      if (product_id) {
        updated = await FavoriteService.removeProduct(user_id, product_id);
      }
      if (vendor_id) {
        updated = await FavoriteService.removeVendor(user_id, vendor_id);
      }

      return res.json({
        success: true,
        message: "Removed from favorites",
        data: updated,
      });

    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }
}

export default new FavoriteController();
