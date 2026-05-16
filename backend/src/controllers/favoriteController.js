import {
  addFavoriteRestaurant,
  getFavoriteRestaurants,
  removeFavoriteRestaurant,
} from "../services/favoriteService.js";

export const addFavorite = async (req, res) => {
  const favorite = await addFavoriteRestaurant({
    userId: req.user.id,
    restaurantId: req.params.restaurantId,
  });

  res.status(201).json({
    success: true,
    message: "Restaurant added to favorites",
    data: {
      favorite,
    },
  });
};

export const removeFavorite = async (req, res) => {
  await removeFavoriteRestaurant({
    userId: req.user.id,
    restaurantId: req.params.restaurantId,
  });

  res.status(200).json({
    success: true,
    message: "Restaurant removed from favorites",
  });
};

export const getFavorites = async (req, res) => {
  const favorites = await getFavoriteRestaurants(req.user.id);

  res.status(200).json({
    success: true,
    data: {
      favorites,
    },
  });
};
