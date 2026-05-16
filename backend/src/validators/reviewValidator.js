import { body } from "express-validator";

export const createReviewValidator = [
  body("restaurantId")
    .trim()
    .notEmpty()
    .withMessage("Restaurant id is required"),
  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5"),
  body("comment")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Review comment cannot exceed 1000 characters"),
];
