
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://ghumi-go-1.onrender.com/api/v1"

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json"
  }
});

let accessToken = null;
let refreshPromise = null;

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const clearAccessToken = () => {
  accessToken = null;
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/google") ||
      originalRequest.url?.includes("/auth/refresh") ||
      originalRequest.url?.includes("/auth/logout")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${API_BASE_URL}/auth/refresh`,
            {},
            { withCredentials: true }
          )
          .then((response) => {
            const token = response.data?.data?.accessToken;

            if (!token) {
              throw new Error("Access token missing from refresh response");
            }

            setAccessToken(token);
            return token;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newToken = await refreshPromise;

      originalRequest.headers.Authorization = `Bearer ${newToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      clearAccessToken();
      window.dispatchEvent(new Event("ghumigo:session-expired"));

      return Promise.reject(refreshError);
    }
  }
);

// Authentication APIs

export const googleLogin = async (credential) => {
  const response = await api.post("/auth/google", {
    credential
  });

  const result = response.data.data;

  setAccessToken(result.accessToken);

  return result;
};

export const refreshAuthSession = async () => {
  const response = await api.post("/auth/refresh", {});

  const result = response.data.data;

  setAccessToken(result.accessToken);

  return result;
};

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout", {});
  } finally {
    clearAccessToken();
  }
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data.data.user;
};

// Student verification APIs

export const submitStudentVerification = async (formData) => {
  const response = await api.post(
    "/verification/student",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );

  return response.data.data;
};

export const getStudentVerificationStatus = async () => {
  const response = await api.get("/verification/status");
  return response.data.data;
};

// Phase 1 public bike APIs

export const getPublicBikes = async (params = {}, config = {}) => {
  const response = await api.get("/bikes", {
    params,
    signal: config.signal
  });

  return response.data;
};

export const getPublicBikeById = async (bikeId, config = {}) => {
  const response = await api.get(`/bikes/${bikeId}`, {
    signal: config.signal
  });

  return response.data;
};

export const getApiErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.code === "ECONNABORTED") {
    return "The request took too long. Please try again.";
  }

  if (!error.response) {
    return "Unable to connect to Ghumi-Go. Please check your connection.";
  }

  return "Something went wrong. Please try again.";
};

export default api;
