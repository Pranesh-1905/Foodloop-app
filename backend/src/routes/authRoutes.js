import { Router } from "express";
import {
  getAuthStatus,
  getProfile,
  login,
  signup,
  updateProfile,
} from "../controllers/authController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  loginValidator,
  signupValidator,
  updateProfileValidator,
} from "../validators/authValidator.js";

const router = Router();

router.get("/", asyncHandler(getAuthStatus));
router.post("/signup", signupValidator, validateRequest, asyncHandler(signup));
router.post("/login", loginValidator, validateRequest, asyncHandler(login));
router.get("/profile", authMiddleware, asyncHandler(getProfile));
router.put(
  "/profile",
  authMiddleware,
  updateProfileValidator,
  validateRequest,
  asyncHandler(updateProfile)
);

export default router;
