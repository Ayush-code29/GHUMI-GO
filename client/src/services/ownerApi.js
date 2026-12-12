
import api from "./api";

const unwrap = (response) =>
  response.data?.data ?? response.data;

export const getOwnerApplicationStatus = async () => {
  return unwrap(await api.get("/owner/status"));
};

export const submitOwnerApplication = async (formData) => {
  return unwrap(
    await api.post("/owner/apply", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
  );
};

export const getOwnerDashboard = async () => {
  return unwrap(await api.get("/dashboard/owner"));
};

export const getOwnerBikeListings = async () => {
  return unwrap(await api.get("/bikes/owner/my-listings"));
};

export const getOwnerBike = async (bikeId) => {
  return unwrap(
    await api.get(`/bikes/owner/my-listings/${bikeId}`)
  );
};

export const createOwnerBike = async (formData) => {
  return unwrap(
    await api.post("/bikes", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
  );
};

export const updateOwnerBike = async (bikeId, payload) => {
  return unwrap(
    await api.patch(
      `/bikes/owner/my-listings/${bikeId}`,
      payload
    )
  );
};

export const updateOwnerBikeAvailability = async (
  bikeId,
  isAvailable
) => {
  return unwrap(
    await api.patch(
      `/bikes/owner/my-listings/${bikeId}/availability`,
      { isAvailable }
    )
  );
};

export const deleteOwnerBike = async (bikeId) => {
  return unwrap(
    await api.delete(`/bikes/owner/my-listings/${bikeId}`)
  );
};

export const getOwnerApiError = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong. Please try again.";
