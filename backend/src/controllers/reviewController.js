import {
  addRestaurantReview,
  getRestaurantReviews,
} from "../services/reviewService.js";

export const addReview = async (req, res) => {
  const review = await addRestaurantReview({
    userId: req.user.id,
    payload: req.body,
  });

  res.status(201).json({
    success: true,
    message: "Review added successfully",
    data: {
      review,
    },
  });
};

export const getReviews = async (req, res) => {
  const result = await getRestaurantReviews(req.params.restaurantId);

  res.status(200).json({
    success: true,
    data: result,
  });
};
