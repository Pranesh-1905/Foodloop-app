import { body } from "express-validator";

const roles = ["USER", "RESTAURANT", "ADMIN"];

export const signupValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be between 2 and 80 characters"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .isLength({ min: 7, max: 20 })
    .withMessage("Phone number must be between 7 and 20 characters")
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage("Phone number contains invalid characters"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(roles)
    .withMessage("Role must be USER, RESTAURANT, or ADMIN"),
];

export const loginValidator = [
  body().custom((value) => {
    if (value.identifier || value.email || value.phone) {
      return true;
    }

    throw new Error("Email or phone is required");
  }),
  body("identifier").optional().trim(),
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  body("phone").optional().trim(),
  body("password").notEmpty().withMessage("Password is required"),
];

export const updateProfileValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be between 2 and 80 characters"),
  body("phone")
    .optional()
    .trim()
    .isLength({ min: 7, max: 20 })
    .withMessage("Phone number must be between 7 and 20 characters")
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage("Phone number contains invalid characters"),
];
