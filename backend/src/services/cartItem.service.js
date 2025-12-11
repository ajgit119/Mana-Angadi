import CartItem from "../models/cartItem.model.js";

class CartItemService {
  
  async addItem(data) {
    return await CartItem.create(data);
  }

  async updateItem(id, data) {
    return await CartItem.findByIdAndUpdate(id, data, { new: true });
  }

  async getItemsByCart(cart_id) {
    return await CartItem.find({ cart_id })
      .populate("variant_id");
  }

  async removeItem(id) {
    return await CartItem.findByIdAndDelete(id);
  }
}

export default new CartItemService();
