import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import foodReducer from "./foodSlice";
import restaurantReducer from "./restaurantSlice";
import orderReducer from "./orderSlice";
import userReducer from "./userSlice";
import analyticsReducer from "./analyticsSlice";
import paymentReducer from "./paymentSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    food: foodReducer,
    restaurant: restaurantReducer,
    orders: orderReducer,
    user: userReducer,
    analytics: analyticsReducer,
    payments: paymentReducer,
  },
});
