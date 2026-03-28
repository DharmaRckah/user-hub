import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use((response) => {
  const payload = response.data;

  // Normalize API shape from { success, message, data, meta } to a flat response.data
  // so pages can read response.data.users / response.data.user / response.data.message.
  if (payload && typeof payload === "object" && "success" in payload) {
    const dataPart =
      payload.data && typeof payload.data === "object" ? payload.data : {};

    response.data = {
      ...dataPart,
      message: payload.message,
      success: payload.success,
      meta: payload.meta ?? null,
    };
  }

  return response;
});

export default api;
