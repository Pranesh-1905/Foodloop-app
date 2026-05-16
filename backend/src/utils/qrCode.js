export const generateOrderQrCode = ({ orderId, userId, foodItemId, restaurantId }) => {
  const qrPayload = JSON.stringify({
    type: "FOODLOOP_ORDER_PICKUP",
    orderId,
    userId,
    foodItemId,
    restaurantId,
  });

  return qrPayload;
};
