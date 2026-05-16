import { Router } from "express";
import {
  createFood,
  deleteFood,
  getFoodById,
  getFoods,
  updateFood,
} from "../controllers/foodController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createFoodValidator,
  foodQueryValidator,
  updateFoodValidator,
} from "../validators/foodValidator.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("RESTAURANT"),
  upload.single("image"),
  createFoodValidator,
  validateRequest,
  asyncHandler(createFood)
);

router.get("/", foodQueryValidator, validateRequest, asyncHandler(getFoods));
router.get("/:id", asyncHandler(getFoodById));

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("RESTAURANT"),
  upload.single("image"),
  updateFoodValidator,
  validateRequest,
  asyncHandler(updateFood)
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("RESTAURANT"),
  asyncHandler(deleteFood)
);

export default router;
