import DeliveryAssignment from "../models/deliveryAssignment.model.js";

class DeliveryAssignmentService {

  async assignOrder(data) {
    return await DeliveryAssignment.create(data);
  }

  async getAssignmentByOrder(order_id) {
    return await DeliveryAssignment.findOne({ order_id })
      .populate("delivery_partner_id")
      .populate("order_id");
  }

  async getById(id) {
    return await DeliveryAssignment.findById(id)
      .populate("delivery_partner_id")
      .populate("order_id");
  }

  async getAll(filter = {}) {
    return await DeliveryAssignment.find(filter)
      .populate("delivery_partner_id")
      .populate("order_id");
  }

  async updateAssignment(id, data) {
    return await DeliveryAssignment.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteAssignment(id) {
    return await DeliveryAssignment.findByIdAndDelete(id);
  }

  // Status update helpers
  async markAccepted(id) {
    return await DeliveryAssignment.findByIdAndUpdate(
      id,
      { status: "ACCEPTED", accepted_at: new Date() },
      { new: true }
    );
  }

  async markPickedUp(id) {
    return await DeliveryAssignment.findByIdAndUpdate(
      id,
      { status: "PICKED_UP", picked_up_at: new Date() },
      { new: true }
    );
  }

  async markDelivered(id) {
    return await DeliveryAssignment.findByIdAndUpdate(
      id,
      { status: "COMPLETED", delivered_at: new Date() },
      { new: true }
    );
  }

  async cancelAssignment(id, reason) {
    return await DeliveryAssignment.findByIdAndUpdate(
      id,
      {
        status: "CANCELLED",
        cancel_reason: reason || null
      },
      { new: true }
    );
  }
}

export default new DeliveryAssignmentService();
