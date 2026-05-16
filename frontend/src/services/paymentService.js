import api from "./api";

export const paymentService = {
  createPaymentOrder: (payload) => api.post("/payments/create-order", payload),
  verifyPayment: (payload) => api.post("/payments/verify", payload),
  getPaymentHistory: (params) => api.get("/payments/history", { params }),
  getWalletData: () => api.get("/payments/wallet"),
};
