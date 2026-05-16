import api from "./api";

export const reviewService = {
  // Add a review for a restaurant
  addRestaurantReview: (payload) => api.post("/reviews", payload),

  // Get reviews for a restaurant
  getRestaurantReviews: (restaurantId) => api.get(`/reviews/${restaurantId}`),
};
