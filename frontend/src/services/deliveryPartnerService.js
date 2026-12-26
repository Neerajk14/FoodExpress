import api from "./api";

export const toggleOnline = async () => {
  const response = await api.patch("/DeliveryPartner/toggle-online");
  return response.data;
};

export const getAvailableRequests = async () => {
  const response = await api.get("/DeliveryPartner/available-requests");
  return response.data;
};

export const acceptDeliveryRequest = async (id) => {
  const response = await api.patch(
    `/DeliveryPartner/accept-request/${id}`
  );
  return response.data;
};

export const updateDeliveryOrderStatus = async (orderId, status) => {
  const response = await api.patch(
    `/DeliveryPartner/update-order-status/${orderId}`,
    { status }
  );
  return response.data;
};

export const getDeliveryHistory = async () => {
  const response = await api.get("/DeliveryPartner/delivery-history");
  return response.data;
};

export const updateDeliveryLocation = async (data) => {
  const response = await api.patch(
    "/DeliveryPartner/update-location",
    data
  );
  return response.data;
};
export const getMyOnlineStatus = async () => {
  const response = await api.get("/DeliveryPartner/my-status");
  return response.data;
};
export const getMyActiveDeliveries = async () => {
  const response = await api.get("/DeliveryPartner/my-active-deliveries");
  return response.data;
};
 