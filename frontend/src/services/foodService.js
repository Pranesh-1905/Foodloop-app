import api from "./api";

export const foodService = {
  create: (payload) => api.post("/foods/", payload),
  list: (params) => api.get("/foods/", { params }),
  getById: (id) => api.get(`/foods/${id}`),
  listFoodItems: (params) => api.get("/foods/", { params }),
  getFoodItemById: (id) => api.get(`/foods/${id}`),
  update: (id, payload) => api.put(`/foods/${id}`, payload),
  remove: (id) => api.delete(`/foods/${id}`),
};
