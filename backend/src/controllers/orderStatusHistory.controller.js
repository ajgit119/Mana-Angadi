import OrderStatusHistoryService from "../services/orderStatusHistory.service.js";

class OrderStatusHistoryController {

  async create(req, res) {
    try {
      const { order_id, old_status, new_status, changed_by_user_id, notes } = req.body;

      if (!order_id || !new_status) {
        return res.status(400).json({ error: "order_id and new_status are required" });
      }

      const entry = await OrderStatusHistoryService.logStatusChange({
        order_id,
        old_status,
        new_status,
        changed_by_user_id: changed_by_user_id || null,
        notes: notes || null
      });

      return res.status(201).json(entry);

    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }


  async getAll(req, res) {
    const history = await OrderStatusHistoryService.getAll();
    return res.json(history);
  }

  async getByOrder(req, res) {
    const history = await OrderStatusHistoryService.getHistoryByOrder(req.params.order_id);
    return res.json(history);
  }

  async getOne(req, res) {
    const item = await OrderStatusHistoryService.getOne(req.params.id);
    return res.json(item);
  }

  async remove(req, res) {
    await OrderStatusHistoryService.delete(req.params.id);
    return res.json({ message: "History entry deleted" });
  }
}

export default new OrderStatusHistoryController();
