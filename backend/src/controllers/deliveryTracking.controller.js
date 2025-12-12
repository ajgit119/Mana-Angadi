import DeliveryTrackingService from "../services/deliveryTracking.service.js";
import mongoose from "mongoose";

const isValid = (id) => mongoose.Types.ObjectId.isValid(id);

class DeliveryTrackingController {

  async trackOrder(req, res) {
    try {
      const { order_id } = req.params;

      if (!isValid(order_id)) {
        return res.status(400).json({ success: false, message: "Invalid order_id" });
      }

      const tracking = await DeliveryTrackingService.getTracking(order_id);

      if (!tracking) {
        return res.status(404).json({
          success: false,
          message: "No tracking data found for this order"
        });
      }

      return res.json({ success: true, tracking });

    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new DeliveryTrackingController();
