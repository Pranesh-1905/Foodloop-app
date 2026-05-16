import {
  createFoodItem,
  deleteFoodItem,
  getFoodItemById,
  listFoodItems,
  updateFoodItem,
} from "../services/foodService.js";
import { getUploadedFileUrl } from "../utils/uploadPath.js";

export const createFood = async (req, res) => {
  const food = await createFoodItem({
    payload: req.body,
    userId: req.user.id,
    imageUrl: getUploadedFileUrl(req.file),
  });

  res.status(201).json({
    success: true,
    message: "Food listing created successfully",
    data: {
      food,
    },
  });
};

export const getFoods = async (req, res) => {
  const result = await listFoodItems(req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
};

export const getFoodById = async (req, res) => {
  const food = await getFoodItemById(req.params.id);

  res.status(200).json({
    success: true,
    data: {
      food,
    },
  });
};

export const updateFood = async (req, res) => {
  const food = await updateFoodItem({
    foodId: req.params.id,
    payload: req.body,
    userId: req.user.id,
    imageUrl: getUploadedFileUrl(req.file),
  });

  res.status(200).json({
    success: true,
    message: "Food listing updated successfully",
    data: {
      food,
    },
  });
};

export const deleteFood = async (req, res) => {
  await deleteFoodItem({
    foodId: req.params.id,
    userId: req.user.id,
  });

  res.status(200).json({
    success: true,
    message: "Food listing deleted successfully",
  });
};
