import { Router } from "express";
import {
  cancelReservation,
  getHistory,
  getOrder,
  getRestaurantOrdersList,
  pickupOrder,
  reserveFood,
} from "../controllers/orderController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createOrderValidator,
  orderHistoryValidator,
  pickupOrderValidator,
} from "../validators/orderValidator.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("USER"),
  createOrderValidator,
  validateRequest,
  asyncHandler(reserveFood)
);

router.get(
  "/history",
  authMiddleware,
  orderHistoryValidator,
  validateRequest,
  asyncHandler(getHistory)
);

router.get(
  "/restaurant/orders",
  authMiddleware,
  roleMiddleware("RESTAURANT"),
  orderHistoryValidator,
  validateRequest,
  asyncHandler(getRestaurantOrdersList)
);

router.get("/:id", authMiddleware, asyncHandler(getOrder));

router.put(
  "/:id/cancel",
  authMiddleware,
  roleMiddleware("USER"),
  asyncHandler(cancelReservation)
);

router.put(
  "/:id/pickup",
  authMiddleware,
  roleMiddleware("RESTAURANT"),
  pickupOrderValidator,
  validateRequest,
  asyncHandler(pickupOrder)
);

export default router;
