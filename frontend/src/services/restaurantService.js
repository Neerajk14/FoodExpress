import api from "./api";

export const searchRestaurants = async (params) => {
  const response = await api.get("/Restaurant/search-restaurants", {
    params,
  });

  return response.data;
};


export const getRestaurantDetails = async (restaurantId) => {
  const response = await api.get(
    `/Restaurant/details/${restaurantId}`
  );

  return response.data;
};
export const getMyRestaurant = async () => {
  const response = await api.get("/Restaurant/my-restaurant");
  return response.data;
};

export const toggleRestaurantOpen = async () => {
  const response = await api.patch("/Restaurant/toggle-open");
  return response.data;
};

export const toggleAcceptingOrders = async () => {
  const response = await api.patch("/Restaurant/toggle-orders");
  return response.data;
};