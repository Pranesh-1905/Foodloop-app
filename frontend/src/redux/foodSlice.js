import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { foodService } from "../services/foodService";

export const fetchFoodItems = createAsyncThunk(
  "food/fetchFoodItems",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await foodService.listFoodItems(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchFoodItemById = createAsyncThunk(
  "food/fetchFoodItemById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await foodService.getFoodItemById(id);
      return response.data.data.food;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  foods: [],
  selectedFood: null,
  pagination: null,
  loading: false,
  detailLoading: false,
  error: null,
  filters: {
    keyword: "",
    category: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  },
};

const foodSlice = createSlice({
  name: "food",
  initialState,
  reducers: {
    setFoodFilters: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
    },
    clearSelectedFood: (state) => {
      state.selectedFood = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFoodItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFoodItems.fulfilled, (state, action) => {
        state.loading = false;
        state.foods = action.payload.foods || [];
        state.pagination = action.payload.pagination || null;
      })
      .addCase(fetchFoodItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchFoodItemById.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchFoodItemById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedFood = action.payload;
      })
      .addCase(fetchFoodItemById.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSelectedFood, setFoodFilters } = foodSlice.actions;
export default foodSlice.reducer;
