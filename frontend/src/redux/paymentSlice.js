import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { paymentService } from "../services/paymentService";

export const createPaymentOrderThunk = createAsyncThunk(
  "payments/createOrder",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await paymentService.createPaymentOrder(payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const verifyPaymentThunk = createAsyncThunk(
  "payments/verify",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await paymentService.verifyPayment(payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchPaymentHistoryThunk = createAsyncThunk(
  "payments/fetchHistory",
  async (params, { rejectWithValue }) => {
    try {
      const response = await paymentService.getPaymentHistory(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchWalletDataThunk = createAsyncThunk(
  "payments/fetchWallet",
  async (_, { rejectWithValue }) => {
    try {
      const response = await paymentService.getWalletData();
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const paymentSlice = createSlice({
  name: "payments",
  initialState: {
    paymentLoading: false,
    historyLoading: false,
    walletLoading: false,
    paymentStatus: null,
    transactions: [],
    walletData: null,
    error: null,
    currentPaymentIntent: null,
  },
  reducers: {
    clearPaymentState: (state) => {
      state.paymentStatus = null;
      state.currentPaymentIntent = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Payment Order
      .addCase(createPaymentOrderThunk.pending, (state) => {
        state.paymentLoading = true;
        state.error = null;
      })
      .addCase(createPaymentOrderThunk.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.currentPaymentIntent = action.payload;
      })
      .addCase(createPaymentOrderThunk.rejected, (state, action) => {
        state.paymentLoading = false;
        state.error = action.payload;
      })
      // Verify Payment
      .addCase(verifyPaymentThunk.pending, (state) => {
        state.paymentLoading = true;
        state.error = null;
      })
      .addCase(verifyPaymentThunk.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.paymentStatus = "success";
      })
      .addCase(verifyPaymentThunk.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentStatus = "failed";
        state.error = action.payload;
      })
      // Fetch History
      .addCase(fetchPaymentHistoryThunk.pending, (state) => {
        state.historyLoading = true;
      })
      .addCase(fetchPaymentHistoryThunk.fulfilled, (state, action) => {
        state.historyLoading = false;
        state.transactions = action.payload || [];
      })
      .addCase(fetchPaymentHistoryThunk.rejected, (state, action) => {
        state.historyLoading = false;
        state.error = action.payload;
      })
      // Fetch Wallet
      .addCase(fetchWalletDataThunk.pending, (state) => {
        state.walletLoading = true;
      })
      .addCase(fetchWalletDataThunk.fulfilled, (state, action) => {
        state.walletLoading = false;
        state.walletData = action.payload;
      })
      .addCase(fetchWalletDataThunk.rejected, (state, action) => {
        state.walletLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearPaymentState } = paymentSlice.actions;
export default paymentSlice.reducer;
