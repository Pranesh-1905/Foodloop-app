import { Router } from "express";
import {
  createOrUpdateRestaurant,
  getRestaurantDetails,
  getAnalytics,
} from "../controllers/restaurantController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { restaurantValidator } from "../validators/restaurantValidator.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("RESTAURANT"),
  upload.single("image"),
  restaurantValidator,
  validateRequest,
  asyncHandler(createOrUpdateRestaurant)
);

router.get(
  "/analytics/dashboard",
  authMiddleware,
  roleMiddleware("RESTAURANT"),
  asyncHandler(getAnalytics)
);

router.get("/:id", asyncHandler(getRestaurantDetails));

export default router;
