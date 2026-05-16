import { create } from "axios";
import Toast from "react-native-toast-message";

import { API_TIMEOUT, BASE_URL } from "../constants/config";
import { getAuthToken } from "../utils/tokenManager";

const api = create({
  baseURL: BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Something went wrong. Please try again.";

    if (error.code === "ECONNABORTED") {
      Toast.show({
        type: "error",
        text1: "Request timed out",
      });
    }

    return Promise.reject({
      ...error,
      message,
      status: error.response?.status,
    });
  }
);

export default api;
