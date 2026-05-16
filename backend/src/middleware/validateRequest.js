import { validationResult } from "express-validator";
import { ApiError } from "../utils/apiError.js";

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  const message = errors
    .array()
    .map((error) => error.msg)
    .join(", ");

  next(new ApiError(422, message));
};
