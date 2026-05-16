import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";

const foodInclude = {
  restaurant: {
    select: {
      id: true,
      name: true,
      address: true,
      latitude: true,
      longitude: true,
      imageUrl: true,
    },
  },
};

const toDate = (value) => (value ? new Date(value) : undefined);

const parsePrice = (value) => {
  if (value === undefined) {
    return undefined;
  }

  return Number(value);
};

const normalizeImagePath = (imagePath) => {
  if (!imagePath) {
    return undefined;
  }

  return imagePath.replace(/\\/g, "/");
};

const getOwnedRestaurant = async (ownerId) => {
  const restaurant = await prisma.restaurant.findFirst({
    where: {
      ownerId,
    },
  });

  if (!restaurant) {
    throw new ApiError(400, "Create your restaurant profile before adding food listings");
  }

  return restaurant;
};

const ensureFutureExpiry = (expiryTime) => {
  if (expiryTime <= new Date()) {
    throw new ApiError(422, "Expiry time must be in the future");
  }
};

const ensurePickupWindow = (pickupStart, pickupEnd, expiryTime) => {
  if (pickupStart >= pickupEnd) {
    throw new ApiError(422, "Pickup start must be before pickup end");
  }

  if (pickupEnd > expiryTime) {
    throw new ApiError(422, "Pickup end must be before expiry time");
  }
};

const buildFoodData = (payload, imageUrl) => {
  const data = {};

  for (const key of ["title", "description", "category"]) {
    if (payload[key] !== undefined) {
      data[key] = String(payload[key]).trim();
    }
  }

  if (payload.originalPrice !== undefined) {
    data.originalPrice = parsePrice(payload.originalPrice);
  }

  if (payload.discountedPrice !== undefined) {
    data.discountedPrice = parsePrice(payload.discountedPrice);
  }

  if (payload.quantity !== undefined) {
    data.quantity = Number(payload.quantity);
  }

  if (payload.expiryTime !== undefined) {
    data.expiryTime = toDate(payload.expiryTime);
  }

  if (payload.pickupStart !== undefined) {
    data.pickupStart = toDate(payload.pickupStart);
  }

  if (payload.pickupEnd !== undefined) {
    data.pickupEnd = toDate(payload.pickupEnd);
  }

  const normalizedImagePath = normalizeImagePath(imageUrl);
  if (normalizedImagePath) {
    data.imageUrl = normalizedImagePath;
  }

  if (payload.isAvailable !== undefined) {
    data.isAvailable = payload.isAvailable === true || payload.isAvailable === "true";
  }

  return data;
};

const assertFoodOwnership = async ({ foodId, userId }) => {
  const food = await prisma.foodItem.findUnique({
    where: {
      id: foodId,
    },
    include: {
      restaurant: {
        select: {
          ownerId: true,
        },
      },
    },
  });

  if (!food) {
    throw new ApiError(404, "Food listing not found");
  }

  if (food.restaurant.ownerId !== userId) {
    throw new ApiError(403, "You can only manage your own food listings");
  }

  return food;
};

export const createFoodItem = async ({ payload, userId, imageUrl }) => {
  const restaurant = await getOwnedRestaurant(userId);
  const data = buildFoodData(payload, imageUrl);

  ensureFutureExpiry(data.expiryTime);
  ensurePickupWindow(data.pickupStart, data.pickupEnd, data.expiryTime);

  return prisma.foodItem.create({
    data: {
      ...data,
      restaurantId: restaurant.id,
    },
    include: foodInclude,
  });
};

export const listFoodItems = async (query) => {
  const {
    keyword,
    category,
    sortBy = "createdAt",
    sortOrder = "desc",
    page = 1,
    limit = 20,
  } = query;

  const take = Math.min(Number(limit) || 20, 50);
  const skip = ((Number(page) || 1) - 1) * take;
  const orderField = sortBy === "price" ? "discountedPrice" : "createdAt";
  const orderDirection = sortOrder === "asc" ? "asc" : "desc";

  const where = {
    isAvailable: true,
    quantity: {
      gt: 0,
    },
    expiryTime: {
      gt: new Date(),
    },
    ...(category && {
      category: {
        equals: category,
        mode: "insensitive",
      },
    }),
    ...(keyword && {
      OR: [
        {
          title: {
            contains: keyword,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: keyword,
            mode: "insensitive",
          },
        },
        {
          restaurant: {
            name: {
              contains: keyword,
              mode: "insensitive",
            },
          },
        },
      ],
    }),
  };

  const [foods, total] = await Promise.all([
    prisma.foodItem.findMany({
      where,
      include: foodInclude,
      orderBy: {
        [orderField]: orderDirection,
      },
      skip,
      take,
    }),
    prisma.foodItem.count({ where }),
  ]);

  return {
    foods,
    pagination: {
      page: Number(page) || 1,
      limit: take,
      total,
      pages: Math.ceil(total / take),
    },
  };
};

export const getFoodItemById = async (foodId) => {
  const food = await prisma.foodItem.findFirst({
    where: {
      id: foodId,
      isAvailable: true,
      quantity: {
        gt: 0,
      },
      expiryTime: {
        gt: new Date(),
      },
    },
    include: foodInclude,
  });

  if (!food) {
    throw new ApiError(404, "Food listing not found");
  }

  return food;
};

export const updateFoodItem = async ({ foodId, payload, userId, imageUrl }) => {
  const existingFood = await assertFoodOwnership({ foodId, userId });
  const data = buildFoodData(payload, imageUrl);
  const nextExpiryTime = data.expiryTime || existingFood.expiryTime;
  const nextPickupStart = data.pickupStart || existingFood.pickupStart;
  const nextPickupEnd = data.pickupEnd || existingFood.pickupEnd;

  ensureFutureExpiry(nextExpiryTime);
  ensurePickupWindow(nextPickupStart, nextPickupEnd, nextExpiryTime);

  return prisma.foodItem.update({
    where: {
      id: foodId,
    },
    data,
    include: foodInclude,
  });
};

export const deleteFoodItem = async ({ foodId, userId }) => {
  await assertFoodOwnership({ foodId, userId });

  await prisma.foodItem.delete({
    where: {
      id: foodId,
    },
  });
};
