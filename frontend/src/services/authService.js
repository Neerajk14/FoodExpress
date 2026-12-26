import api from "./api";

export const registerCustomer = async (data) => {
  const response = await api.post("/User/register", data);
  return response.data;
};

export const registerRestaurantOwner = async (data) => {
  const response = await api.post(
    "/User/register-restaurant-owner",
    data
  );
  return response.data;
};

export const registerDeliveryPartner = async (data) => {
  const response = await api.post(
    "/User/register-delivery-partner",
    data
  );
  return response.data;
};
export const loginUser = async (data) => {
  const response = await api.post("/User/login", data);
  return response.data;
};