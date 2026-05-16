import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";

const normalizeImagePath = (imagePath) => imagePath?.replace(/\\/g, "/");

const buildRestaurantData = (payload, imageUrl) => {
  const data = {
    name: payload.name.trim(),
    description: payload.description?.trim(),
    address: payload.address.trim(),
  };

  if (payload.latitude !== undefined && payload.latitude !== "") {
    data.latitude = Number(payload.latitude);
  }

  if (payload.longitude !== undefined && payload.longitude !== "") {
    data.longitude = Number(payload.longitude);
  }

  const normalizedImagePath = normalizeImagePath(imageUrl);
  if (normalizedImagePath) {
    data.imageUrl = normalizedImagePath;
  }

  return data;
};

export const upsertRestaurantForOwner = async ({ ownerId, payload, imageUrl }) => {
  const data = buildRestaurantData(payload, imageUrl);
  const existingRestaurant = await prisma.restaurant.findFirst({
    where: {
      ownerId,
    },
  });

  if (existingRestaurant) {
    return prisma.restaurant.update({
      where: {
        id: existingRestaurant.id,
      },
      data,
    });
  }

  return prisma.restaurant.create({
    data: {
      ...data,
      ownerId,
    },
  });
};

export const getRestaurantById = async (restaurantId) => {
  const restaurant = await prisma.restaurant.findUnique({
    where: {
      id: restaurantId,
    },
    include: {
      foodItems: {
        where: {
          isAvailable: true,
          quantity: {
            gt: 0,
          },
          expiryTime: {
            gt: new Date(),
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!restaurant) {
    throw new ApiError(404, "Restaurant not found");
  }

  const ratingAggregate = await prisma.review.aggregate({
    where: {
      restaurantId,
    },
    _avg: {
      rating: true,
    },
    _count: {
      rating: true,
    },
  });

  return {
    ...restaurant,
    ratingSummary: {
      averageRating: ratingAggregate._avg.rating
        ? Number(ratingAggregate._avg.rating.toFixed(2))
        : 0,
      totalReviews: ratingAggregate._count.rating,
    },
  };
};

export const getRestaurantAnalytics = async (restaurantOwnerId) => {
  const restaurant = await prisma.restaurant.findFirst({
    where: {
      ownerId: restaurantOwnerId,
    },
  });

  if (!restaurant) {
    throw new ApiError(404, "Restaurant not found");
  }

  // Get analytics data
  const [totalOrders, totalRevenue, completedOrders, foodItems, reviews] = await Promise.all([
    prisma.order.count({
      where: {
        foodItem: {
          restaurantId: restaurant.id,
        },
      },
    }),
    prisma.order.aggregate({
      where: {
        foodItem: {
          restaurantId: restaurant.id,
        },
        status: "PICKED_UP",
      },
      _sum: {
        totalPrice: true,
      },
    }),
    prisma.order.count({
      where: {
        foodItem: {
          restaurantId: restaurant.id,
        },
        status: "PICKED_UP",
      },
    }),
    prisma.foodItem.findMany({
      where: {
        restaurantId: restaurant.id,
      },
      select: {
        id: true,
        title: true,
        discountedPrice: true,
        orders: {
          select: {
            quantity: true,
          },
        },
      },
    }),
    prisma.review.aggregate({
      where: {
        restaurantId: restaurant.id,
      },
      _avg: {
        rating: true,
      },
      _count: true,
    }),
  ]);

  // Calculate popular items
  const popularItems = foodItems
    .map((item) => ({
      id: item.id,
      title: item.title,
      totalSold: item.orders.reduce((sum, order) => sum + order.quantity, 0),
      revenue: (item.orders.reduce((sum, order) => sum + order.quantity, 0) * item.discountedPrice),
    }))
    .sort((a, b) => b.totalSold - a.totalSold)
    .slice(0, 5);

  return {
    restaurant: {
      id: restaurant.id,
      name: restaurant.name,
      imageUrl: restaurant.imageUrl,
    },
    totalOrders,
    completedOrders,
    totalRevenue: totalRevenue._sum.totalPrice || 0,
    averageRating: reviews._avg.rating ? Number(reviews._avg.rating.toFixed(2)) : 0,
    totalReviews: reviews._count,
    popularItems,
  };
};
