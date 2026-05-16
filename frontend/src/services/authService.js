import api from "./api";

export const authService = {
  getAuthStatus: () => api.get("/auth/"),
  registerUser: (payload) => api.post("/auth/signup", payload),
  loginUser: (payload) => api.post("/auth/login", payload),
  getUserProfile: () => api.get("/auth/profile"),
};
