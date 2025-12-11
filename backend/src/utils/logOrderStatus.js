import OrderStatusHistoryService from "../services/orderStatusHistory.service.js";

export const logOrderStatus = async ({
  order_id,
  old_status,
  new_status,
  user_id,
  notes
}) => {
  return await OrderStatusHistoryService.logStatusChange({
    order_id,
    old_status,
    new_status,
    changed_by_user_id: user_id || null,
    notes: notes || null
  });
};
