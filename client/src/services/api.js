
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export const getPublicBikes = async (params = {}) => {
  const response = await api.get("/bikes", { params });
  return response.data;
};

export const getPublicBike = async (bikeId) => {
  const response = await api.get(`/bikes/${bikeId}`);
  return response.data;
};

export const getPublicReviews = async (params = {}) => {
  const response = await api.get("/reviews/public", { params });
  return response.data;
};

export default api;
