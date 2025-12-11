import mongoose from "mongoose";
import DeliveryPartnerService from "../services/deliveryPartner.service.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

class DeliveryPartnerController {

  async create(req, res) {
    try {
      const { user_id, vehicle_type } = req.body;

      if (!user_id || !vehicle_type) {
        return res.status(400).json({ success: false, message: "user_id and vehicle_type are required" });
      }

      if (!isValidId(user_id)) {
        return res.status(400).json({ success: false, message: "Invalid user_id" });
      }

      const partner = await DeliveryPartnerService.createPartner(req.body);

      return res.status(201).json({ success: true, partner });

    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  async getAll(req, res) {
    const partners = await DeliveryPartnerService.getAllPartners();
    return res.json({ success: true, total: partners.length, partners });
  }

  async getById(req, res) {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    const partner = await DeliveryPartnerService.getPartnerById(id);

    if (!partner) {
      return res.status(404).json({ success: false, message: "Delivery partner not found" });
    }

    return res.json({ success: true, partner });
  }

  async update(req, res) {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    const updated = await DeliveryPartnerService.updatePartner(id, req.body);

    if (!updated) {
      return res.status(404).json({ success: false, message: "Delivery partner not found" });
    }

    return res.json({ success: true, partner: updated });
  }

  async delete(req, res) {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    const deleted = await DeliveryPartnerService.deletePartner(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Delivery partner not found" });
    }

    return res.json({ success: true, message: "Delivery partner deleted" });
  }

  async updateLocation(req, res) {
    try {
      const { id } = req.params;
      const { latitude, longitude } = req.body;

      if (!isValidId(id)) {
        return res.status(400).json({ success: false, message: "Invalid ID" });
      }

      if (latitude == null || longitude == null) {
        return res.status(400).json({ success: false, message: "Latitude and longitude required" });
      }

      const updated = await DeliveryPartnerService.updateLocation(
        id, Number(latitude), Number(longitude)
      );

      return res.json({ success: true, partner: updated });

    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }
}

export default new DeliveryPartnerController();
