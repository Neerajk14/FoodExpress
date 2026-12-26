import api from "./api";

export const getIncomingOrders = async (page = 1, pageSize = 10) => {
  const response = await api.get("/RestaurantOrder/incoming-orders", {
    params: { page, pageSize },
  });
  return response.data;
};

export const acceptOrder = async (id) => {
  const response = await api.patch(`/RestaurantOrder/accept-order/${id}`);
  return response.data;
};

export const rejectOrder = async (id) => {
  const response = await api.patch(`/RestaurantOrder/reject-order/${id}`);
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await api.patch(
    `/RestaurantOrder/update-status/${id}`,
    null,
    { params: { status } }
  );
  return response.data;
};

export const getRestaurantOrderDetails = async (id) => {
  const response = await api.get(`/RestaurantOrder/order-details/${id}`);
  return response.data;
};

export const filterOrders = async (status, page = 1, pageSize = 10) => {
  const response = await api.get("/RestaurantOrder/filter-orders", {
    params: { status, page, pageSize },
  });
  return response.data;
};