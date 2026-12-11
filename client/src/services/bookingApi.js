import api from "./api";

const unwrap = (response) => {
  return response.data?.data ?? response.data;
};

// Create a new rental request
export const createBooking = async (payload) => {
  const response = await api.post("/bookings", payload);
  return unwrap(response);
};

// Get current user's bookings.
// Backend automatically checks the logged-in user's role.
export const getMyBookings = async (params = {}) => {
  const response = await api.get("/bookings/my-bookings", {
    params,
  });

  return unwrap(response);
};

// Get all bookings belonging to the owner.
export const getOwnerBookings = async (params = {}) => {
  const response = await api.get("/bookings/my-bookings", {
    params,
  });

  return unwrap(response);
};

// Get one booking
export const getBooking = async (bookingId) => {
  const response = await api.get(`/bookings/${bookingId}`);
  return unwrap(response);
};

// Accept booking request
export const acceptBooking = async (bookingId, payload = {}) => {
  const response = await api.patch(
    `/bookings/${bookingId}/accept`,
    payload
  );

  return unwrap(response);
};

// Reject booking request
export const rejectBooking = async (bookingId, reason) => {
  const response = await api.patch(
    `/bookings/${bookingId}/reject`,
    { reason }
  );

  return unwrap(response);
};

// Cancel booking
export const cancelBooking = async (bookingId, reason = "") => {
  const response = await api.patch(
    `/bookings/${bookingId}/cancel`,
    { reason }
  );

  return unwrap(response);
};

// Start rental
export const startBooking = async (bookingId) => {
  const response = await api.patch(
    `/bookings/${bookingId}/start`,
    {}
  );

  return unwrap(response);
};

// Renter requests bike return
export const requestBookingReturn = async (bookingId) => {
  const response = await api.patch(
    `/bookings/${bookingId}/return-request`,
    {}
  );

  return unwrap(response);
};

// Owner completes rental
export const completeBooking = async (bookingId) => {
  const response = await api.patch(
    `/bookings/${bookingId}/complete`,
    {}
  );

  return unwrap(response);
};

// Owner records offline payment
export const recordBookingPayment = async (
  bookingId,
  payload
) => {
  const response = await api.patch(
    `/bookings/${bookingId}/payment`,
    payload
  );

  return unwrap(response);
};

// Create handover or return inspection
export const createInspection = async (
  bookingId,
  type,
  payload
) => {
  const response = await api.post(
    `/bookings/${bookingId}/inspections/${type}`,
    payload
  );

  return unwrap(response);
};

// Get booking inspections
export const getInspections = async (bookingId) => {
  const response = await api.get(
    `/bookings/${bookingId}/inspections`
  );

  return unwrap(response);
};

// Confirm an inspection
export const confirmInspection = async (
  bookingId,
  inspectionId
) => {
  const response = await api.patch(
    `/bookings/${bookingId}/inspections/${inspectionId}/confirm`,
    {}
  );

  return unwrap(response);
};

// Consistent API error message
export const getBookingError = (error) => {
  return (
    error.response?.data?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
};