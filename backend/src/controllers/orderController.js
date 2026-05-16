import {
  cancelOrder,
  confirmPickup,
  createOrder,
  getOrderById,
  getOrderHistory,
  getRestaurantOrders,
} from "../services/orderService.js";

export const reserveFood = async (req, res) => {
  const order = await createOrder({
    userId: req.user.id,
    payload: req.body,
  });

  res.status(201).json({
    success: true,
    message: "Food reserved successfully",
    data: {
      order,
    },
  });
};

export const getOrder = async (req, res) => {
  const order = await getOrderById({
    orderId: req.params.id,
    user: req.user,
  });

  res.status(200).json({
    success: true,
    data: {
      order,
    },
  });
};

export const getHistory = async (req, res) => {
  const result = await getOrderHistory({
    user: req.user,
    query: req.query,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
};

export const getRestaurantOrdersList = async (req, res) => {
  const result = await getRestaurantOrders({
    restaurantOwnerId: req.user.id,
    query: req.query,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
};

export const cancelReservation = async (req, res) => {
  const order = await cancelOrder({
    orderId: req.params.id,
    userId: req.user.id,
  });

  res.status(200).json({
    success: true,
    message: "Reservation cancelled successfully",
    data: {
      order,
    },
  });
};

export const pickupOrder = async (req, res) => {
  const order = await confirmPickup({
    orderId: req.params.id,
    userId: req.user.id,
    qrCode: req.body.qrCode,
  });

  res.status(200).json({
    success: true,
    message: "Pickup confirmed successfully",
    data: {
      order,
    },
  });
};
