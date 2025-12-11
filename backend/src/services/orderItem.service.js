import OrderItem from "../models/orderItem.model.js";

class OrderItemService {
  async createItem(data) {
    return await OrderItem.create(data);
  }

  async getItemsByOrder(order_id) {
    return await OrderItem.find({ order_id })
      .populate("product_id")
      .populate("variant_id");
  }

  async getOne(id) {
    return await OrderItem.findById(id)
      .populate("product_id")
      .populate("variant_id");
  }

  async updateItem(id, data) {
    return await OrderItem.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteItem(id) {
    return await OrderItem.findByIdAndDelete(id);
  }

  async getAll() {
    return await OrderItem.find()
      .populate("order_id")
      .populate("product_id")
      .populate("variant_id");
  }
}

export default new OrderItemService();
