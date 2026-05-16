import { prisma } from "./src/config/prisma.js";

async function fixQRCodes() {
  const orders = await prisma.order.findMany();
  for (const order of orders) {
    if (order.qrCode.startsWith("data:image/")) {
      // We need restaurantId to reconstruct the payload
      const foodItem = await prisma.foodItem.findUnique({
        where: { id: order.foodItemId }
      });
      if (foodItem) {
        const qrPayload = JSON.stringify({
          type: "FOODLOOP_ORDER_PICKUP",
          orderId: order.id,
          userId: order.userId,
          foodItemId: order.foodItemId,
          restaurantId: foodItem.restaurantId,
        });
        await prisma.order.update({
          where: { id: order.id },
          data: { qrCode: qrPayload }
        });
        console.log(`Fixed QR code for order ${order.id}`);
      }
    }
  }
  console.log("Done");
}

fixQRCodes().catch(console.error).finally(() => prisma.$disconnect());
