import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import Stripe from "stripe";

// Use Stripe Secret Key from env
const stripeKey = process.env.STRIPE_SECRET_KEY || "";
const isDummyKey = !stripeKey || stripeKey.includes("YOUR_SECRET_KEY_HERE");

if (isDummyKey) {
  console.warn("⚠️  STRIPE_SECRET_KEY is missing or using placeholder in .env. Payments will not work.");
}

const stripe = new Stripe(isDummyKey ? "sk_test_51dummyKeyForInitializationOnly" : stripeKey);

export const processPaymentIntent = async ({ userId, payload }) => {
  const { foodItemId, quantity } = payload;
  const numQuantity = Number(quantity);

  const foodItem = await prisma.foodItem.findUnique({
    where: { id: foodItemId },
    include: { restaurant: true },
  });

  if (!foodItem || !foodItem.isAvailable) {
    throw new ApiError(404, "Food listing not found or unavailable");
  }

  if (numQuantity > foodItem.quantity) {
    throw new ApiError(400, "Requested quantity exceeds available inventory");
  }

  const amount = Number(foodItem.discountedPrice) * numQuantity;
  const amountInCents = Math.round(amount * 100);

  // Create Stripe Payment Intent
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: "usd",
    metadata: {
      userId,
      foodItemId,
      restaurantId: foodItem.restaurantId,
      quantity: numQuantity.toString(),
    },
  });

  return {
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
    amount,
    currency: "USD",
  };
};

export const verifyAndCompletePayment = async ({ userId, payload }) => {
  const { paymentIntentId, orderPayload } = payload;

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  if (paymentIntent.status !== "succeeded") {
    throw new ApiError(400, "Payment verification failed or payment not completed.");
  }

  // Create the actual order now that payment succeeded
  const { foodItemId, quantity } = orderPayload;
  const numQuantity = Number(quantity);

  return prisma.$transaction(async (tx) => {
    const foodItem = await tx.foodItem.findUnique({
      where: { id: foodItemId },
    });

    if (!foodItem || foodItem.quantity < numQuantity) {
      throw new ApiError(400, "Item no longer available in the requested quantity");
    }

    const totalPrice = Number(foodItem.discountedPrice) * numQuantity;

    // Update inventory
    await tx.foodItem.update({
      where: { id: foodItemId },
      data: {
        quantity: { decrement: numQuantity },
        isAvailable: foodItem.quantity - numQuantity > 0,
      },
    });

    // Create Order
    const order = await tx.order.create({
      data: {
        userId,
        foodItemId,
        quantity: numQuantity,
        totalPrice,
        qrCode: JSON.stringify({
          type: "FOODLOOP_ORDER_PICKUP",
          userId,
          foodItemId,
        }), // simple payload, orderId will be added after if needed, but this is fine
        status: "CONFIRMED", // Auto confirm since it's paid
      },
    });

    // Update qrCode with real order ID
    await tx.order.update({
      where: { id: order.id },
      data: {
        qrCode: JSON.stringify({
          type: "FOODLOOP_ORDER_PICKUP",
          orderId: order.id,
          userId,
          foodItemId,
          restaurantId: foodItem.restaurantId,
        }),
      },
    });

    // Create Payment record
    await tx.payment.create({
      data: {
        orderId: order.id,
        userId,
        restaurantId: foodItem.restaurantId,
        amount: totalPrice,
        currency: "USD",
        status: "SUCCESS",
        transactionId: paymentIntentId,
      },
    });

    return order;
  });
};

export const fetchPaymentHistory = async ({ user, query }) => {
  const where = user.role === "RESTAURANT" ? { restaurantId: user.id } : { userId: user.id };

  const payments = await prisma.payment.findMany({
    where,
    include: {
      order: {
        include: { foodItem: true },
      },
      restaurant: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return payments;
};

export const fetchWalletData = async ({ user }) => {
  if (user.role === "RESTAURANT") {
    // Restaurant Earnings
    const payments = await prisma.payment.aggregate({
      where: { restaurantId: user.id, status: "SUCCESS" },
      _sum: { amount: true },
      _count: true,
    });

    return {
      totalEarnings: payments._sum.amount || 0,
      totalTransactions: payments._count,
    };
  } else {
    // User Savings & Spendings
    const payments = await prisma.payment.aggregate({
      where: { userId: user.id, status: "SUCCESS" },
      _sum: { amount: true },
      _count: true,
    });

    // Calculate savings
    const userPayments = await prisma.payment.findMany({
      where: { userId: user.id, status: "SUCCESS" },
      include: { order: { include: { foodItem: true } } },
    });

    let totalSavings = 0;
    userPayments.forEach((p) => {
      const origPrice = Number(p.order.foodItem.originalPrice);
      const discPrice = Number(p.order.foodItem.discountedPrice);
      totalSavings += (origPrice - discPrice) * p.order.quantity;
    });

    return {
      totalSpent: payments._sum.amount || 0,
      totalSavings,
      rescuedMeals: payments._count,
    };
  }
};
