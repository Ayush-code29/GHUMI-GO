
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({
  allowedRoles,
  requireVerifiedStudent = false
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f4f0e8]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d6d0c5] border-t-[#f29f32]" />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (user.accountStatus && user.accountStatus !== "active") {
    return <Navigate to="/account-unavailable" replace />;
  }

  if (
    allowedRoles?.length &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (
    requireVerifiedStudent &&
    user.studentVerificationStatus !== "verified"
  ) {
    return <Navigate to="/verify-student" replace />;
  }

  return <Outlet />;
}
