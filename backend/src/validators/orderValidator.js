import { body, query } from "express-validator";

const statuses = ["PENDING", "CONFIRMED", "PICKED_UP", "CANCELLED"];

export const createOrderValidator = [
  body("foodItemId").trim().notEmpty().withMessage("Food item id is required"),
  body("quantity")
    .isInt({ min: 1 })
    .withMessage("Quantity must be at least 1"),
];

export const pickupOrderValidator = [
  body("qrCode")
    .notEmpty()
    .withMessage("QR code is required")
    .isString()
    .withMessage("QR code must be a string"),
];

export const orderHistoryValidator = [
  query("status")
    .optional()
    .isIn(statuses)
    .withMessage("Status must be PENDING, CONFIRMED, PICKED_UP, or CANCELLED"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50"),
];
