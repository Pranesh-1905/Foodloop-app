import {
  getRestaurantById,
  upsertRestaurantForOwner,
  getRestaurantAnalytics,
} from "../services/restaurantService.js";
import { getUploadedFileUrl } from "../utils/uploadPath.js";

export const createOrUpdateRestaurant = async (req, res) => {
  const restaurant = await upsertRestaurantForOwner({
    ownerId: req.user.id,
    payload: req.body,
    imageUrl: getUploadedFileUrl(req.file),
  });

  res.status(200).json({
    success: true,
    message: "Restaurant profile saved successfully",
    data: {
      restaurant,
    },
  });
};

export const getRestaurantDetails = async (req, res) => {
  const restaurant = await getRestaurantById(req.params.id);

  res.status(200).json({
    success: true,
    data: {
      restaurant,
    },
  });
};

export const getAnalytics = async (req, res) => {
  const analytics = await getRestaurantAnalytics(req.user.id);

  res.status(200).json({
    success: true,
    data: analytics,
  });
};
