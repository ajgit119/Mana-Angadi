import DeliveryPartner from "../models/deliveryPartner.model.js";

class DeliveryPartnerService {

  async createPartner(data) {
    return await DeliveryPartner.create(data);
  }

  async getAllPartners(filter = {}) {
    return await DeliveryPartner.find(filter).populate("user_id");
  }

  async getPartnerById(id) {
    return await DeliveryPartner.findById(id).populate("user_id");
  }

  async updatePartner(id, data) {
    return await DeliveryPartner.findByIdAndUpdate(id, data, { new: true });
  }

  async deletePartner(id) {
    return await DeliveryPartner.findByIdAndDelete(id);
  }

  async updateLocation(id, latitude, longitude) {
    return await DeliveryPartner.findByIdAndUpdate(
      id,
      {
        current_latitude: latitude,
        current_longitude: longitude,
        last_location_updated_at: new Date(),
      },
      { new: true }
    );
  }
}

export default new DeliveryPartnerService();
