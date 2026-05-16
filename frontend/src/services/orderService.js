import api from "./api";

export const orderService = {
  // Create a new order
  createOrder: (payload) => api.post("/orders", payload),

  // Get user's order history
  getOrderHistory: (params) => api.get("/orders/history", { params }),

  // Get orders for restaurant
  getRestaurantOrders: (params) => api.get("/orders/restaurant/orders", { params }),

  // Get specific order details
  getOrderById: (id) => api.get(`/orders/${id}`),

  // Cancel an order
  cancelOrder: (id) => api.put(`/orders/${id}/cancel`),

  // Confirm pickup (for restaurants)
  confirmPickup: (id, payload) => api.put(`/orders/${id}/pickup`, payload),
};
