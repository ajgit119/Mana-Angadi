import mongoose from "mongoose";
import DeliveryAssignmentService from "../services/deliveryAssignment.service.js";
import DeliveryEventService from "../services/deliveryEvent.service.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

class DeliveryAssignmentController {
  // ASSIGN ORDER TO DELIVERY PARTNER
  async assign(req, res) {
    try {
      const { order_id, delivery_partner_id } = req.body;

      if (!order_id || !delivery_partner_id) {
        return res.status(400).json({
          success: false,
          message: "order_id and delivery_partner_id are required",
        });
      }

      if (!isValidId(order_id) || !isValidId(delivery_partner_id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid IDs",
        });
      }

      // Ensure only 1 active assignment per order
      const existing = await DeliveryAssignmentService.getAssignmentByOrder(
        order_id
      );
      if (existing) {
        return res.status(400).json({
          success: false,
          message: "This order is already assigned to a delivery partner",
        });
      }

      const assignment = await DeliveryAssignmentService.assignOrder({
        order_id,
        delivery_partner_id,
      });

      return res.status(201).json({ success: true, assignment });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  // GET ALL ASSIGNMENTS
  async getAll(req, res) {
    const assignments = await DeliveryAssignmentService.getAll();
    return res.json({ success: true, total: assignments.length, assignments });
  }

  // GET BY ORDER
  async getByOrder(req, res) {
    const { order_id } = req.params;

    if (!isValidId(order_id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid order_id" });
    }

    const assignment = await DeliveryAssignmentService.getAssignmentByOrder(
      order_id
    );
    return res.json({ success: true, assignment });
  }

  // STATUS CHANGES
  async accept(req, res) {
    const { id } = req.params;

    const updated = await DeliveryAssignmentService.markAccepted(id);

    // Log event
    await DeliveryEventService.createEvent({
      delivery_assignment_id: id,
      event_type: "STATUS_UPDATE",
      status: "ACCEPTED",
      notes: "Delivery partner accepted assignment",
    });

    return res.json({ success: true, assignment: updated });
  }

  async pickup(req, res) {
    const { id } = req.params;

    const updated = await DeliveryAssignmentService.markPickedUp(id);

    // Log event
    await DeliveryEventService.createEvent({
      delivery_assignment_id: id,
      event_type: "STATUS_UPDATE",
      status: "PICKED_UP",
      notes: "Order picked up from store",
    });

    return res.json({ success: true, assignment: updated });
  }

  async deliver(req, res) {
    const { id } = req.params;

    const updated = await DeliveryAssignmentService.markDelivered(id);

    // Log event
    await DeliveryEventService.createEvent({
      delivery_assignment_id: id,
      event_type: "STATUS_UPDATE",
      status: "COMPLETED",
      notes: "Order delivered to customer",
    });

    return res.json({ success: true, assignment: updated });
  }

  async cancel(req, res) {
    const { id } = req.params;
    const { reason } = req.body;

    const updated = await DeliveryAssignmentService.cancelAssignment(
      id,
      reason
    );

    // Log event
    await DeliveryEventService.createEvent({
      delivery_assignment_id: id,
      event_type: "STATUS_UPDATE",
      status: "CANCELLED",
      notes: reason || "Assignment cancelled",
    });

    return res.json({ success: true, assignment: updated });
  }
}

export default new DeliveryAssignmentController();
