
import api from "./api";

const unwrap = (response) =>
  response.data?.data ?? response.data;

export const getAdminVerificationQueue = async (params = {}) => {
  const response = await api.get(
    "/admin/verifications/queue",
    { params }
  );

  return {
    items: Array.isArray(response.data?.data)
      ? response.data.data
      : [],

    meta: response.data?.pagination ?? null
  };
};

export const getAdminVerificationDocumentPreview = async (
  verificationId
) =>
  unwrap(
    await api.get(
      `/admin/verifications/${verificationId}/document-preview`
    )
  );

export const reviewAdminVerification = async (
  verificationId,
  action,
  reason = ""
) =>
  unwrap(
    await api.patch(
      `/admin/verifications/${verificationId}/${action}`,
      { reason }
    )
  );

export const getAdminVerificationApiError = (error) =>
  error.response?.data?.message ||
  (
    error.code === "ECONNABORTED"
      ? "Request timed out. Please try again."
      : ""
  ) ||
  (
    !error.response
      ? "Unable to connect to Ghumi-Go. Check your connection."
      : ""
  ) ||
  error.message ||
  "Something went wrong.";
