import api from "./api";

export const restaurantService = {
  save: (payload) => api.post("/restaurants/", payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  }),
  getById: (id) => api.get(`/restaurants/${id}`),
  getRestaurantById: (id) => api.get(`/restaurants/${id}`),
  
  // Analytics
  getAnalytics: () => api.get("/restaurants/analytics/dashboard"),
  
  // Food Management
  createFood: (payload) => api.post("/foods", payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  }),
  
  updateFood: (id, payload) => api.put(`/foods/${id}`, payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  }),
  
  deleteFood: (id) => api.delete(`/foods/${id}`),
};
