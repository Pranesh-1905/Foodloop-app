import { Router } from "express";
import {
  addFavorite,
  getFavorites,
  removeFavorite,
} from "../controllers/favoriteController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.use(authMiddleware, roleMiddleware("USER"));

router.post("/:restaurantId", asyncHandler(addFavorite));
router.delete("/:restaurantId", asyncHandler(removeFavorite));
router.get("/", asyncHandler(getFavorites));

export default router;
