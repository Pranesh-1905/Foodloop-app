import { body } from "express-validator";

export const restaurantValidator = [
  body("name").trim().notEmpty().withMessage("Restaurant name is required"),
  body("address").trim().notEmpty().withMessage("Restaurant address is required"),
  body("description").optional().trim(),
  body("latitude")
    .optional({ values: "falsy" })
    .isFloat({ min: -90, max: 90 })
    .withMessage("Latitude must be between -90 and 90"),
  body("longitude")
    .optional({ values: "falsy" })
    .isFloat({ min: -180, max: 180 })
    .withMessage("Longitude must be between -180 and 180"),
];
