import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import Toast from "react-native-toast-message";

import { authService } from "../services/authService";
import {
  clearAuthToken,
  setAuthToken,
} from "../utils/tokenManager";
import {
  clearStoredSession,
  getStoredSession,
  saveSession,
} from "../utils/storage";

export const loginUser = createAsyncThunk(
  "auth/login",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await authService.loginUser(payload);
      const session = response.data.data;
      await saveSession(session);
      return session;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const signupUser = createAsyncThunk(
  "auth/signup",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await authService.registerUser(payload);
      const session = response.data.data;
      await saveSession(session);
      return session;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const session = await getStoredSession();

      if (!session.token) {
        return null;
      }

      setAuthToken(session.token);
      const response = await authService.getUserProfile();
      const user = response.data.data.user;
      const restoredSession = {
        token: session.token,
        user,
      };

      await saveSession(restoredSession);
      return restoredSession;
    } catch (error) {
      await clearStoredSession();
      clearAuthToken();
      return rejectWithValue(error.message);
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  await clearStoredSession();
  clearAuthToken();
});

const initialState = {
  user: null,
  token: null,
  loading: false,
  restoring: true,
  isAuthenticated: false,
};

const applyAuthSuccess = (state, action) => {
  state.loading = false;
  state.restoring = false;
  state.user = action.payload.user;
  state.token = action.payload.token;
  state.isAuthenticated = true;
  setAuthToken(action.payload.token);
};

const applyAuthFailure = (state, action) => {
  state.loading = false;
  state.restoring = false;
  state.user = null;
  state.token = null;
  state.isAuthenticated = false;
  clearAuthToken();
  Toast.show({
    type: "error",
    text1: action.payload || "Authentication failed",
  });
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      clearAuthToken();
    },
    loginSuccess: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.loading = false;
      state.restoring = false;
      setAuthToken(action.payload.token);
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loginUser.fulfilled, applyAuthSuccess)
      .addCase(loginUser.rejected, applyAuthFailure)
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(signupUser.fulfilled, applyAuthSuccess)
      .addCase(signupUser.rejected, applyAuthFailure)
      .addCase(restoreSession.pending, (state) => {
        state.restoring = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.restoring = false;
        if (action.payload?.token) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
          setAuthToken(action.payload.token);
        } else {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
          clearAuthToken();
        }
      })
      .addCase(restoreSession.rejected, (state) => {
        state.restoring = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.restoring = false;
      });
  },
});

export const { loginSuccess, logout, setLoading } = authSlice.actions;
export default authSlice.reducer;
