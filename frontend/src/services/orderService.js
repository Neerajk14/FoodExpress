import api from "./api";

export const createOrder = async (data) => {
  const response = await api.post("/Order/create", data);
  return response.data;
};

export const getMyOrders = async (page=1, pageSize=10) => {
  const response = await api.get("/Order/my-orders",{ params: { page, pageSize },});
  return response.data;
};

export const getOrderDetails = async (id) => {
  const response = await api.get(`/Order/details/${id}`);
  return response.data;
};

export const cancelOrder = async (id) => {
  const response = await api.patch(`/Order/cancel/${id}`);
  return response.data;
};
export const getCheckoutConfig = async () => {
  const response = await api.get("/Order/checkout-config");
  return response.data;
};
export const markPaymentSuccess = async (orderId) => {
  const response = await api.post(`/Order/payment/success/${orderId}`);
  return response.data;
};
 