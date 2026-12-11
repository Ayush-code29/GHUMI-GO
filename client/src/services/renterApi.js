import api from "./api";

const unwrap = (response) => response.data?.data ?? response.data;

/** Fetch the authenticated student's renter dashboard summary. */
export const getRenterDashboard = async (config = {}) => {
  const response = await api.get("/dashboard/user", config);
  return unwrap(response);
};

export const getRenterApiError = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === "ECONNABORTED") {
    return "The dashboard request took too long. Please try again.";
  }
  if (!error.response) {
    return "Unable to connect to Ghumi-Go. Check your connection and try again.";
  }
  return error.message || "Something went wrong. Please try again.";
};
