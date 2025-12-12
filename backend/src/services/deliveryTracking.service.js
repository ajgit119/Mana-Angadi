import DeliveryTracking from "../models/deliveryTracking.model.js";
import DeliveryEvent from "../models/deliveryEvent.model.js";
import DeliveryAssignment from "../models/deliveryAssignment.model.js";

class DeliveryTrackingService {

  // Initialize tracking record when assignment is created
  async initTracking(order_id, assignment) {
    return await DeliveryTracking.create({
      order_id,
      delivery_assignment_id: assignment._id,
      delivery_partner_id: assignment.delivery_partner_id,
      current_status: "ASSIGNED",
      timeline: [
        {
          event: "ASSIGNED",
          notes: "Order assigned to delivery partner",
          timestamp: new Date()
        }
      ]
    });
  }

  // Add status update
  async addStatusEvent(assignment_id, status, notes = null) {
    const assignment = await DeliveryAssignment.findById(assignment_id);

    if (!assignment) throw new Error("Assignment not found");

    return await DeliveryTracking.findOneAndUpdate(
      { delivery_assignment_id: assignment_id },
      {
        current_status: status,
        updated_at: new Date(),
        $push: {
          timeline: {
            event: status,
            notes: notes || null,
            timestamp: new Date()
          }
        }
      },
      { new: true }
    );
  }

  // Add location update
  async updateLocation(assignment_id, latitude, longitude) {
    return await DeliveryTracking.findOneAndUpdate(
      { delivery_assignment_id: assignment_id },
      {
        live_location: {
          latitude,
          longitude,
          last_update: new Date()
        }
      },
      { new: true }
    );
  }

  // Read tracking snapshot
  async getTracking(order_id) {
    return await DeliveryTracking.findOne({ order_id })
      .populate("delivery_partner_id")
      .populate("delivery_assignment_id")
      .populate("order_id");
  }
}

export default new DeliveryTrackingService();
