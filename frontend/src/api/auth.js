import api from "./axios";
export const registerApi = (data) =>
  api.post("/auth/register", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const loginApi = (payload) => api.post("/auth/login", payload);
export const refreshApi = (payload) => api.post("/auth/refresh", payload);
export const logoutApi = (payload) => api.post("/auth/logout", payload);
export const forgotPasswordApi = (payload) =>
  api.post("/auth/forgot-password", payload);
export const resetPasswordApi = (token, payload) =>
  api.post(`/auth/reset-password?token=${token}`, payload);
export const verifyEmailApi = (token) =>
  api.get(`/auth/verify-email?token=${token}`);
export const googleLoginApi = (payload) => api.post("/auth/google", payload);
