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

const getAverageRating = async (restaurantId) => {
  const aggregate = await prisma.review.aggregate({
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
    averageRating: aggregate._avg.rating ? Number(aggregate._avg.rating.toFixed(2)) : 0,
    totalReviews: aggregate._count.rating,
  };
};

export const addRestaurantReview = async ({ userId, payload }) => {
  const restaurantId = payload.restaurantId;
  await ensureRestaurantExists(restaurantId);

  const existingReview = await prisma.review.findUnique({
    where: {
      userId_restaurantId: {
        userId,
        restaurantId,
      },
    },
  });

  if (existingReview) {
    throw new ApiError(409, "You have already reviewed this restaurant");
  }

  const review = await prisma.review.create({
    data: {
      userId,
      restaurantId,
      rating: Number(payload.rating),
      comment: payload.comment?.trim(),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return {
    ...review,
    ratingSummary: await getAverageRating(restaurantId),
  };
};

export const getRestaurantReviews = async (restaurantId) => {
  await ensureRestaurantExists(restaurantId);

  const [reviews, ratingSummary] = await Promise.all([
    prisma.review.findMany({
      where: {
        restaurantId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    getAverageRating(restaurantId),
  ]);

  return {
    reviews,
    ratingSummary,
  };
};
