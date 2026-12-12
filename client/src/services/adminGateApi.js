
import api from "./api";

const unwrap = (response) =>
  response.data?.data ?? response.data;

export const unlockAdminGate = async (password) => {
  return unwrap(
    await api.post("/admin-gate/unlock", { password })
  );
};

export const getAdminGateStatus = async () => {
  return unwrap(
    await api.get("/admin-gate/status")
  );
};

export const lockAdminGate = async () => {
  return unwrap(
    await api.post("/admin-gate/lock", {})
  );
};
