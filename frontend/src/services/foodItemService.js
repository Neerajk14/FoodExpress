
import api from "./api";

export const getRestaurantMenu = async (restaurantId) => {
  const response = await api.get(
    `/FoodItem/restaurant-menu/${restaurantId}`
  );

  return response.data;
};
export const createFoodItem = async (data) => {
  const response = await api.post("/FoodItem/create", data);
  return response.data;
};

export const getMyFoodItems = async (categoryId) => {
  const response = await api.get("/FoodItem/my-food-items", {
    params: categoryId ? { categoryId } : {},
  });
  return response.data;
};

export const updateFoodItem = async (id, data) => {
  const response = await api.put(`/FoodItem/update/${id}`, data);
  return response.data;
};

export const deleteFoodItem = async (id) => {
  const response = await api.delete(`/FoodItem/delete/${id}`);
  return response.data;
};

export const toggleFoodAvailability = async (id) => {
  const response = await api.patch(`/FoodItem/toggle-availability/${id}`);
  return response.data;
};
export const getAvailableFoods = async () => {
  const response = await api.get("/FoodItem/available-foods");
  return response.data;
};