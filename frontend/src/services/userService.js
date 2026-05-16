import api from "./api";

export const userService = {
  getUserProfile: async () => {
    const response = await api.get("/auth/profile");
    return response.data;
  },

  updateUserProfile: async (payload) => {
    const response = await api.put("/auth/profile", payload);
    return response.data;
  },
};
