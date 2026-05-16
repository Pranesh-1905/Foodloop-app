import { Router } from "express";
import {
  addReview,
  getReviews,
} from "../controllers/reviewController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createReviewValidator } from "../validators/reviewValidator.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("USER"),
  createReviewValidator,
  validateRequest,
  asyncHandler(addReview)
);

router.get("/:restaurantId", asyncHandler(getReviews));

export default router;
