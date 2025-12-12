import DeliveryEvent from "../models/deliveryEvent.model.js";

class DeliveryEventService {

  async createEvent(data) {
    return await DeliveryEvent.create(data);
  }

  async getByAssignment(delivery_assignment_id) {
    return await DeliveryEvent.find({ delivery_assignment_id })
      .sort({ created_at: -1 });
  }

  async getAll(filter = {}) {
    return await DeliveryEvent.find(filter).sort({ created_at: -1 });
  }

}

export default new DeliveryEventService();
