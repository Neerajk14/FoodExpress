import api from "./api";

export const addToCart = async (data) => {
  const response = await api.post("/Cart/add", data);
  return response.data;
};

export const getCart = async () => {
  const response = await api.get("/Cart");
  return response.data;
};

export const updateCartItem = async (cartItemId, quantity) => {
  const response = await api.put(`/Cart/update/${cartItemId}`, {
    quantity,
  });
  return response.data;
};

export const removeCartItem = async (cartItemId) => {
  const response = await api.delete(`/Cart/remove/${cartItemId}`);
  return response.data;
};

export const clearCart = async () => {
  const response = await api.delete("/Cart/clear");
  return response.data;
};