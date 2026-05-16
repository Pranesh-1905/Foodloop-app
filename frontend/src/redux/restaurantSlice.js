import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { restaurantService } from "../services/restaurantService";
import { favoriteService } from "../services/favoriteService";
import { reviewService } from "../services/reviewService";

export const fetchRestaurantById = createAsyncThunk(
  "restaurant/fetchRestaurantById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await restaurantService.getRestaurantById(id);
      return response.data.data.restaurant;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchFavorites = createAsyncThunk(
  "restaurant/fetchFavorites",
  async (_, { rejectWithValue }) => {
    try {
      const response = await favoriteService.getFavoriteRestaurants();
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addFavorite = createAsyncThunk(
  "restaurant/addFavorite",
  async (restaurantId, { rejectWithValue }) => {
    try {
      const response = await favoriteService.addFavoriteRestaurant(restaurantId);
      return response.data.data.favorite;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeFavorite = createAsyncThunk(
  "restaurant/removeFavorite",
  async (restaurantId, { rejectWithValue }) => {
    try {
      await favoriteService.removeFavoriteRestaurant(restaurantId);
      return restaurantId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchRestaurantReviews = createAsyncThunk(
  "restaurant/fetchRestaurantReviews",
  async (restaurantId, { rejectWithValue }) => {
    try {
      const response = await reviewService.getRestaurantReviews(restaurantId);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addRestaurantReview = createAsyncThunk(
  "restaurant/addRestaurantReview",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await reviewService.addRestaurantReview(payload);
      return response.data.data.review;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  selectedRestaurant: null,
  favorites: [],
  reviews: [],
  isFavorited: false,
  loading: false,
  reviewsLoading: false,
  actionLoading: false,
  error: null,
  successMessage: null,
};

const restaurantSlice = createSlice({
  name: "restaurant",
  initialState,
  reducers: {
    clearSelectedRestaurant: (state) => {
      state.selectedRestaurant = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    checkIfFavorited: (state) => {
      if (state.selectedRestaurant && state.favorites.length > 0) {
        state.isFavorited = state.favorites.some(
          (fav) => fav.restaurantId === state.selectedRestaurant.id
        );
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRestaurantById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRestaurantById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedRestaurant = action.payload;
      })
      .addCase(fetchRestaurantById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Favorites
      .addCase(fetchFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.loading = false;
        state.favorites = action.payload.favorites || [];
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add Favorite
      .addCase(addFavorite.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(addFavorite.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.favorites.push(action.payload);
        state.isFavorited = true;
        state.successMessage = "Added to favorites!";
      })
      .addCase(addFavorite.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      // Remove Favorite
      .addCase(removeFavorite.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(removeFavorite.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.favorites = state.favorites.filter((fav) => fav.restaurantId !== action.payload);
        state.isFavorited = false;
        state.successMessage = "Removed from favorites";
      })
      .addCase(removeFavorite.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      // Fetch Reviews
      .addCase(fetchRestaurantReviews.pending, (state) => {
        state.reviewsLoading = true;
        state.error = null;
      })
      .addCase(fetchRestaurantReviews.fulfilled, (state, action) => {
        state.reviewsLoading = false;
        state.reviews = action.payload.reviews || [];
      })
      .addCase(fetchRestaurantReviews.rejected, (state, action) => {
        state.reviewsLoading = false;
        state.error = action.payload;
      })
      // Add Review
      .addCase(addRestaurantReview.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(addRestaurantReview.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.reviews.unshift(action.payload);
        state.successMessage = "Review posted successfully!";
      })
      .addCase(addRestaurantReview.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSelectedRestaurant, clearError, clearSuccessMessage, checkIfFavorited } =
  restaurantSlice.actions;
export default restaurantSlice.reducer;
