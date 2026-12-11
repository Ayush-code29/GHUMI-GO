import api from "./api";

const unwrap = (response) => response.data?.data ?? response.data;
const withMeta = (response) => ({
  items: Array.isArray(response.data?.data) ? response.data.data : [],
  meta: response.data?.meta ?? response.data?.pagination ?? null,
});

export const getAdminDashboard = async () => unwrap(await api.get("/admin/dashboard"));

export const getAdminUsers = async (params = {}) => withMeta(await api.get("/admin/users", { params }));
export const getAdminOwners = async (params = {}) => withMeta(await api.get("/admin/owners", { params }));
export const updateAdminUserStatus = async (userId, action, reason = "") =>
  unwrap(await api.patch(`/admin/users/${userId}/${action}`, { reason }));
export const deactivateAdminUser = async (userId, reason = "") =>
  unwrap(await api.patch(`/admin/users/${userId}/deactivate`, { reason }));

export const getAdminBikes = async (params = {}) => withMeta(await api.get("/admin/bikes", { params }));
export const approveAdminBike = async (bikeId) => unwrap(await api.patch(`/admin/bikes/${bikeId}/approve`));
export const rejectAdminBike = async (bikeId, reason) => unwrap(await api.patch(`/admin/bikes/${bikeId}/reject`, { reason }));
export const suspendAdminBike = async (bikeId, reason) => unwrap(await api.patch(`/admin/bikes/${bikeId}/suspend`, { reason }));

export const getAdminVerifications = async (params = {}) => withMeta(await api.get("/admin/verifications", { params }));
export const reviewAdminVerification = async (verificationId, action, reason = "") =>
  unwrap(await api.patch(`/admin/verifications/${verificationId}/${action}`, { reason }));

export const getAdminRentals = async (params = {}) => withMeta(await api.get("/admin/rentals", { params }));
export const getAdminReports = async (params = {}) => withMeta(await api.get("/admin/reports", { params }));
export const updateAdminReport = async (reportId, action, notes = "") =>
  unwrap(await api.patch(`/admin/reports/${reportId}/${action}`, { notes }));

export const getAdminDisputes = async (params = {}) => withMeta(await api.get("/admin/disputes", { params }));
export const resolveAdminDispute = async (disputeId, resolution) =>
  unwrap(await api.patch(`/admin/disputes/${disputeId}/resolve`, { resolution }));

export const getAdminAuditLogs = async (params = {}) => withMeta(await api.get("/admin/audit-logs", { params }));

export const getAdminApiError = (error) =>
  error.response?.data?.message ||
  (error.code === "ECONNABORTED" ? "Request timed out. Please try again." : "") ||
  (!error.response ? "Unable to connect to Ghumi-Go. Check your connection." : "") ||
  error.message ||
  "Something went wrong.";
