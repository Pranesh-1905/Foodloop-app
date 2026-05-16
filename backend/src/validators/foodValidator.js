import { body, query } from "express-validator";

const isFutureDate = (value) => new Date(value) > new Date();

export const createFoodValidator = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("originalPrice")
    .isFloat({ min: 0 })
    .withMessage("Original price must be a non-negative number"),
  body("discountedPrice")
    .isFloat({ min: 0 })
    .withMessage("Discounted price must be a non-negative number")
    .custom((value, { req }) => {
      if (Number(value) > Number(req.body.originalPrice)) {
        throw new Error("Discounted price cannot exceed original price");
      }

      return true;
    }),
  body("quantity")
    .isInt({ min: 1 })
    .withMessage("Quantity must be at least 1"),
  body("expiryTime")
    .isISO8601()
    .withMessage("Expiry time must be a valid ISO date")
    .custom(isFutureDate)
    .withMessage("Expiry time must be in the future"),
  body("pickupStart")
    .isISO8601()
    .withMessage("Pickup start must be a valid ISO date"),
  body("pickupEnd")
    .isISO8601()
    .withMessage("Pickup end must be a valid ISO date")
    .custom((value, { req }) => {
      const pickupStart = new Date(req.body.pickupStart);
      const pickupEnd = new Date(value);
      const expiryTime = new Date(req.body.expiryTime);

      if (pickupStart >= pickupEnd) {
        throw new Error("Pickup start must be before pickup end");
      }

      if (pickupEnd > expiryTime) {
        throw new Error("Pickup end must be before expiry time");
      }

      return true;
    }),
];

export const updateFoodValidator = [
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty"),
  body("category").optional().trim().notEmpty().withMessage("Category cannot be empty"),
  body("originalPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Original price must be a non-negative number"),
  body("discountedPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Discounted price must be a non-negative number"),
  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Quantity must be a non-negative integer"),
  body("expiryTime")
    .optional()
    .isISO8601()
    .withMessage("Expiry time must be a valid ISO date")
    .custom(isFutureDate)
    .withMessage("Expiry time must be in the future"),
  body("pickupStart")
    .optional()
    .isISO8601()
    .withMessage("Pickup start must be a valid ISO date"),
  body("pickupEnd")
    .optional()
    .isISO8601()
    .withMessage("Pickup end must be a valid ISO date"),
  body("isAvailable")
    .optional()
    .isBoolean()
    .withMessage("Availability must be true or false"),
];

export const foodQueryValidator = [
  query("keyword").optional().trim(),
  query("category").optional().trim(),
  query("sortBy")
    .optional()
    .isIn(["price", "createdAt"])
    .withMessage("sortBy must be price or createdAt"),
  query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("sortOrder must be asc or desc"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50"),
];
