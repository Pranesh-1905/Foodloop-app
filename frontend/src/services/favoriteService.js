import api from "./api";

export const favoriteService = {
  // Add a restaurant to favorites
  addFavoriteRestaurant: (restaurantId) => api.post(`/favorites/${restaurantId}`),

  // Remove a restaurant from favorites
  removeFavoriteRestaurant: (restaurantId) => api.delete(`/favorites/${restaurantId}`),

  // Get all favorite restaurants
  getFavoriteRestaurants: () => api.get("/favorites"),
};
