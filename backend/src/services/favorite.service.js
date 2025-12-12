// import Favorite from "../models/favorite.model.js";

// class FavoriteService {
//   async addFavorite(data) {
//     return await Favorite.create(data);
//   }

//   async getUserFavorites(user_id) {
//     return await Favorite.find({ user_id })
//       .populate("product_id")
//       .populate("vendor_id");
//   }

//   async removeFavorite(id) {
//     return await Favorite.findByIdAndDelete(id);
//   }

//   async removeByFilter(filter) {
//     return await Favorite.findOneAndDelete(filter);
//   }
// }

// export default new FavoriteService();

import Favorite from "../models/favorite.model.js";

class FavoriteService {

  async addFavorite(user_id, product_id, vendor_id) {
    let fav = await Favorite.findOne({ user_id });

    // No favorites document yet → create one
    if (!fav) {
      fav = await Favorite.create({
        user_id,
        products: product_id ? [product_id] : [],
        vendors: vendor_id ? [vendor_id] : [],
      });
      return fav;
    }

    // Add product if not already in array
    if (product_id && !fav.products.includes(product_id)) {
      fav.products.push(product_id);
    }

    // Add vendor if not already in array
    if (vendor_id && !fav.vendors.includes(vendor_id)) {
      fav.vendors.push(vendor_id);
    }

    await fav.save();
    return fav;
  }

  async getUserFavorites(user_id) {
    return await Favorite.findOne({ user_id })
      .populate("products")
      .populate("vendors");
  }

  async removeProduct(user_id, product_id) {
    return await Favorite.findOneAndUpdate(
      { user_id },
      { $pull: { products: product_id } },
      { new: true }
    );
  }

  async removeVendor(user_id, vendor_id) {
    return await Favorite.findOneAndUpdate(
      { user_id },
      { $pull: { vendors: vendor_id } },
      { new: true }
    );
  }
}

export default new FavoriteService();
