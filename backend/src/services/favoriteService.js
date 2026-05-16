import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";

const ensureRestaurantExists = async (restaurantId) => {
  const restaurant = await prisma.restaurant.findUnique({
    where: {
      id: restaurantId,
    },
    select: {
      id: true,
    },
  });

  if (!restaurant) {
    throw new ApiError(404, "Restaurant not found");
  }
};

export const addFavoriteRestaurant = async ({ userId, restaurantId }) => {
  await ensureRestaurantExists(restaurantId);

  const existingFavorite = await prisma.favorite.findUnique({
    where: {
      userId_restaurantId: {
        userId,
        restaurantId,
      },
    },
  });

  if (existingFavorite) {
    throw new ApiError(409, "Restaurant is already in favorites");
  }

  return prisma.favorite.create({
    data: {
      userId,
      restaurantId,
    },
    include: {
      restaurant: true,
    },
  });
};

export const removeFavoriteRestaurant = async ({ userId, restaurantId }) => {
  const favorite = await prisma.favorite.findUnique({
    where: {
      userId_restaurantId: {
        userId,
        restaurantId,
      },
    },
  });

  if (!favorite) {
    throw new ApiError(404, "Favorite not found");
  }

  await prisma.favorite.delete({
    where: {
      id: favorite.id,
    },
  });
};

export const getFavoriteRestaurants = async (userId) => {
  return prisma.favorite.findMany({
    where: {
      userId,
    },
    include: {
      restaurant: {
        include: {
          _count: {
            select: {
              reviews: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};
