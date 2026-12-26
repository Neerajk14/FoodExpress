import api from "./api";

export const getMyAddresses = async () => {
  const response = await api.get("/Address/my-addresses");
  return response.data;
};

export const addAddress = async (data) => {
  const response = await api.post("/Address/add", data);
  return response.data;
};

export const updateAddress = async (id, data) => {
  const response = await api.put(`/Address/update/${id}`, data);
  return response.data;
};

export const deleteAddress = async (id) => {
  const response = await api.delete(`/Address/delete/${id}`);
  return response.data;
};

export const setDefaultAddress = async (id) => {
  const response = await api.patch(`/Address/set-default/${id}`);
  return response.data;
};