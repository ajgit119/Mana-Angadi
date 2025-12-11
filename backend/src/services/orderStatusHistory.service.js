import OrderStatusHistory from "../models/orderStatusHistory.model.js";

class OrderStatusHistoryService {
  async logStatusChange(data) {
    return await OrderStatusHistory.create(data);
  }

  async getHistoryByOrder(order_id) {
    return await OrderStatusHistory.find({ order_id })
      .populate("changed_by_user_id")
      .sort({ changed_at: -1 });
  }

  async getOne(id) {
    return await OrderStatusHistory.findById(id)
      .populate("changed_by_user_id");
  }

  async getAll() {
    return await OrderStatusHistory.find()
      .populate("changed_by_user_id")
      .populate("order_id")
      .sort({ changed_at: -1 });
  }

  async delete(id) {
    return await OrderStatusHistory.findByIdAndDelete(id);
  }
}

export default new OrderStatusHistoryService();
