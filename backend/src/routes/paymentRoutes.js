import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createPaymentOrder,
  verifyPayment,
  getPaymentHistory,
  getWalletData,
} from "../controllers/paymentController.js";

const router = express.Router();

router.post("/create-order", authMiddleware, asyncHandler(createPaymentOrder));
router.post("/verify", authMiddleware, asyncHandler(verifyPayment));
router.get("/history", authMiddleware, asyncHandler(getPaymentHistory));
router.get("/wallet", authMiddleware, asyncHandler(getWalletData));

export default router;
