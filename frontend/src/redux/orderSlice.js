import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { orderService } from "../services/orderService";

export const createOrder = createAsyncThunk(
  "orders/createOrder",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await orderService.createOrder(payload);
      return response.data.data.order;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchOrderHistory = createAsyncThunk(
  "orders/fetchOrderHistory",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await orderService.getOrderHistory(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  "orders/fetchOrderById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await orderService.getOrderById(id);
      return response.data.data.order;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const cancelOrderThunk = createAsyncThunk(
  "orders/cancelOrder",
  async (id, { rejectWithValue }) => {
    try {
      const response = await orderService.cancelOrder(id);
      return response.data.data.order;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const confirmPickupThunk = createAsyncThunk(
  "orders/confirmPickup",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const response = await orderService.confirmPickup(id, payload);
      return response.data.data.order;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  orders: [],
  selectedOrder: null,
  loading: false,
  detailLoading: false,
  actionLoading: false,
  error: null,
  successMessage: null,
};

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Order
      .addCase(createOrder.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.orders.push(action.payload);
        state.selectedOrder = action.payload;
        state.successMessage = "Order created successfully!";
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      // Fetch Order History
      .addCase(fetchOrderHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders || [];
      })
      .addCase(fetchOrderHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Order By ID
      .addCase(fetchOrderById.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload;
      })
      // Cancel Order
      .addCase(cancelOrderThunk.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(cancelOrderThunk.fulfilled, (state, action) => {
        state.actionLoading = false;
        const index = state.orders.findIndex((o) => o.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.selectedOrder?.id === action.payload.id) {
          state.selectedOrder = action.payload;
        }
        state.successMessage = "Order cancelled successfully!";
      })
      .addCase(cancelOrderThunk.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      // Confirm Pickup
      .addCase(confirmPickupThunk.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(confirmPickupThunk.fulfilled, (state, action) => {
        state.actionLoading = false;
        const index = state.orders.findIndex((o) => o.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.selectedOrder?.id === action.payload.id) {
          state.selectedOrder = action.payload;
        }
        state.successMessage = "Pickup confirmed!";
      })
      .addCase(confirmPickupThunk.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSelectedOrder, clearError, clearSuccessMessage } = orderSlice.actions;
export default orderSlice.reducer;
