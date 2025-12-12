import mongoose from "mongoose";
import DeliveryEventService from "../services/deliveryEvent.service.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

class DeliveryEventController {

  // CREATE EVENT
  async create(req, res) {
    try {
      const {
        delivery_assignment_id,
        event_type,
        status,
        latitude,
        longitude,
        notes
      } = req.body;

      if (!delivery_assignment_id || !event_type) {
        return res.status(400).json({
          success: false,
          message: "delivery_assignment_id and event_type are required"
        });
      }

      if (!isValidId(delivery_assignment_id)) {
        return res.status(400).json({ success: false, message: "Invalid delivery_assignment_id" });
      }

      const event = await DeliveryEventService.createEvent({
        delivery_assignment_id,
        event_type,
        status: status || null,
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        notes: notes || null
      });

      return res.status(201).json({ success: true, event });

    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // GET ALL EVENTS OF A DELIVERY ASSIGNMENT
  async getByAssignment(req, res) {
    const { assignment_id } = req.params;

    if (!isValidId(assignment_id)) {
      return res.status(400).json({ success: false, message: "Invalid assignment_id" });
    }

    const events = await DeliveryEventService.getByAssignment(assignment_id);
    return res.json({ success: true, total: events.length, events });
  }

  // GET ALL EVENTS
  async getAll(req, res) {
    const events = await DeliveryEventService.getAll();
    return res.json({ success: true, total: events.length, events });
  }
}

export default new DeliveryEventController();
