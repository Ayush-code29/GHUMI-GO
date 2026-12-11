import api from "./api";

const unwrap = (response) => response.data?.data ?? response.data;

export const getOwnerDashboard = async () => {
  const response = await api.get("/dashboard/owner");
  return unwrap(response);
};

export const getOwnerBikeListings = async () => {
  const response = await api.get("/bikes/owner/my-listings");
  return unwrap(response);
};

export const getOwnerBike = async (bikeId) => {
  const response = await api.get(`/bikes/owner/my-listings/${bikeId}`);
  return unwrap(response);
};

export const createOwnerBike = async (formData) => {
  const response = await api.post("/bikes", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return unwrap(response);
};

export const updateOwnerBike = async (bikeId, payload) => {
  const response = await api.patch(
    `/bikes/owner/my-listings/${bikeId}`,
    payload
  );
  return unwrap(response);
};

export const updateOwnerBikeAvailability = async (bikeId, isAvailable) => {
  const response = await api.patch(
    `/bikes/owner/my-listings/${bikeId}/availability`,
    { isAvailable }
  );
  return unwrap(response);
};

export const deleteOwnerBike = async (bikeId) => {
  const response = await api.delete(`/bikes/owner/my-listings/${bikeId}`);
  return unwrap(response);
};

export const getOwnerApiError = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong. Please try again.";
