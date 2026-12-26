import api from "./api";

export const getMyCategories = async () => {
  const response = await api.get("/FoodCategory/my-categories");
  return response.data;
};

export const createCategory = async (data) => {
  const response = await api.post("/FoodCategory/create", data);
  return response.data;
};

export const updateCategory = async (id, data) => {
  const response = await api.put(`/FoodCategory/update/${id}`, data);
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await api.delete(`/FoodCategory/delete/${id}`);
  return response.data;
};
// Get Active Categories (Public Home Page)
export const getActiveCategories = async () => {
  const response = await api.get("/FoodCategory/active-categories");
  return response.data;
};