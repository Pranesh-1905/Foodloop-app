import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { generateOrderQrCode } from "../utils/qrCode.js";

const orderInclude = {
  foodItem: {
    include: {
      restaurant: {
        select: {
          id: true,
          ownerId: true,
          name: true,
          address: true,
        },
      },
    },
  },
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
};

const toPublicOrder = (order) => {
  if (!order) {
    return order;
  }

  const publicOrder = { ...order };

  if (publicOrder.foodItem?.restaurant) {
    const { ownerId, ...restaurant } = publicOrder.foodItem.restaurant;
    publicOrder.foodItem = {
      ...publicOrder.foodItem,
      restaurant,
    };
  }

  return publicOrder;
};

const ensureRestaurantOwnsOrder = (order, ownerId) => {
  if (order.foodItem.restaurant.ownerId !== ownerId) {
    throw new ApiError(403, "You can only manage orders for your restaurant");
  }
};

export const createOrder = async ({ userId, payload }) => {
  const quantity = Number(payload.quantity);

  return prisma.$transaction(async (tx) => {
    const foodItem = await tx.foodItem.findUnique({
      where: {
        id: payload.foodItemId,
      },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!foodItem) {
      throw new ApiError(404, "Food listing not found");
    }

    const now = new Date();

    if (!foodItem.isAvailable || foodItem.quantity <= 0 || foodItem.expiryTime <= now) {
      throw new ApiError(400, "Food listing is not available");
    }

    if (quantity > foodItem.quantity) {
      throw new ApiError(400, "Requested quantity exceeds available inventory");
    }

    const totalPrice = Number(foodItem.discountedPrice) * quantity;
    const nextQuantity = foodItem.quantity - quantity;

    const inventoryUpdate = await tx.foodItem.updateMany({
      where: {
        id: foodItem.id,
        isAvailable: true,
        quantity: {
          gte: quantity,
        },
        expiryTime: {
          gt: now,
        },
      },
      data: {
        quantity: {
          decrement: quantity,
        },
        ...(nextQuantity === 0 && { isAvailable: false }),
      },
    });

    if (inventoryUpdate.count !== 1) {
      throw new ApiError(400, "Food listing is no longer available in the requested quantity");
    }

    const order = await tx.order.create({
      data: {
        userId,
        foodItemId: foodItem.id,
        quantity,
        totalPrice,
        qrCode: "pending",
      },
      include: orderInclude,
    });

    const qrCode = await generateOrderQrCode({
      orderId: order.id,
      userId,
      foodItemId: foodItem.id,
      restaurantId: foodItem.restaurant.id,
    });

    const updatedOrder = await tx.order.update({
      where: {
        id: order.id,
      },
      data: {
        qrCode,
      },
      include: orderInclude,
    });

    return toPublicOrder(updatedOrder);
  });
};

export const getOrderById = async ({ orderId, user }) => {
  const order = await prisma.order.findUnique({
    where: {
      id: orderId,
    },
    include: orderInclude,
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (user.role === "USER" && order.userId !== user.id) {
    throw new ApiError(403, "You can only view your own orders");
  }

  if (user.role === "RESTAURANT") {
    ensureRestaurantOwnsOrder(order, user.id);
  }

  return toPublicOrder(order);
};

export const getOrderHistory = async ({ user, query }) => {
  const page = Number(query.page) || 1;
  const take = Math.min(Number(query.limit) || 20, 50);
  const skip = (page - 1) * take;
  const status = query.status;
  const where = {
    ...(status && { status }),
    ...(user.role === "USER" && { userId: user.id }),
    ...(user.role === "RESTAURANT" && {
      foodItem: {
        restaurant: {
          ownerId: user.id,
        },
      },
    }),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders: orders.map(toPublicOrder),
    pagination: {
      page,
      limit: take,
      total,
      pages: Math.ceil(total / take),
    },
  };
};

export const cancelOrder = async ({ orderId, userId }) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: {
        id: orderId,
      },
      include: orderInclude,
    });

    if (!order) {
      throw new ApiError(404, "Order not found");
    }

    if (order.userId !== userId) {
      throw new ApiError(403, "You can only cancel your own reservations");
    }

    if (order.status === "PICKED_UP") {
      throw new ApiError(400, "Picked up orders cannot be cancelled");
    }

    if (order.status === "CANCELLED") {
      throw new ApiError(400, "Reservation is already cancelled");
    }

    const restoredQuantity = order.foodItem.quantity + order.quantity;

    await tx.foodItem.update({
      where: {
        id: order.foodItemId,
      },
      data: {
        quantity: restoredQuantity,
        isAvailable: order.foodItem.expiryTime > new Date() && restoredQuantity > 0,
      },
    });

    const updatedOrder = await tx.order.update({
      where: {
        id: order.id,
      },
      data: {
        status: "CANCELLED",
      },
      include: orderInclude,
    });

    return toPublicOrder(updatedOrder);
  });
};

export const confirmPickup = async ({ orderId, userId, qrCode }) => {
  const order = await prisma.order.findUnique({
    where: {
      id: orderId,
    },
    include: orderInclude,
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  ensureRestaurantOwnsOrder(order, userId);

  if (order.status === "PICKED_UP") {
    throw new ApiError(400, "Duplicate pickup is not allowed");
  }

  if (order.status === "CANCELLED") {
    throw new ApiError(400, "Cancelled orders cannot be picked up");
  }

  if (order.foodItem.expiryTime <= new Date()) {
    throw new ApiError(400, "Food listing has expired");
  }

  if (qrCode && qrCode !== order.qrCode) {
    throw new ApiError(400, "Invalid QR code");
  }

  const updatedOrder = await prisma.order.update({
    where: {
      id: order.id,
    },
    data: {
      status: "PICKED_UP",
      pickupTime: new Date(),
    },
    include: orderInclude,
  });

  return toPublicOrder(updatedOrder);
};

export const getRestaurantOrders = async ({ restaurantOwnerId, query }) => {
  const page = Number(query.page) || 1;
  const take = Math.min(Number(query.limit) || 20, 50);
  const skip = (page - 1) * take;
  const status = query.status;
  
  const where = {
    foodItem: {
      restaurant: {
        ownerId: restaurantOwnerId,
      },
    },
    ...(status && { status }),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders: orders.map(toPublicOrder),
    pagination: {
      page,
      limit: take,
      total,
      pages: Math.ceil(total / take),
    },
  };
};
