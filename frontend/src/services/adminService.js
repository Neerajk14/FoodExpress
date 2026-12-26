
import api from "./api";

export const getPendingRestaurants = async () => {
  const response = await api.get("/Admin/pending-restaurants");
  return response.data;
};

export const getPendingDeliveryPartners = async () => {
  const response = await api.get("/Admin/pending-delivery-partners");
  return response.data;
};

export const approveRestaurant = async (id) => {
  const response = await api.patch(`/Admin/approve-restaurant/${id}`);
  return response.data;
};

export const verifyDeliveryPartner = async (id) => {
  const response = await api.patch(`/Admin/verify-delivery-partner/${id}`);
  return response.data;
};
