import api from "./axios";
export const meApi = () => api.get("/users/me");
export const updateMeApi = (data) =>
  api.put("/users/me", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const listUsersApi = (params) => api.get("/users", { params });
export const userByIdApi = (id) => api.get(`/users/${id}`);
export const deleteUserApi = (id) => api.delete(`/users/${id}`);
