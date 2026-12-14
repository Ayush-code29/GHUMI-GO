
import { Navigate, Route, Routes, Link } from "react-router-dom";

import Home from "../pages/public/Home";
import Consumer from "../pages/public/Consumer";
import BikeDetails from "../pages/public/BikeDetails";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import StudentVerification from "../pages/auth/StudentVerification";

import ProtectedRoute from "../components/auth/ProtectedRoute";

import BookingRequestPage from "../pages/bookings/BookingRequestPage";
import BookingsPage from "../pages/bookings/BookingsPage";
import BookingDetailPage from "../pages/bookings/BookingDetailPage";

import OwnerDashboard from "../pages/owner/OwnerDashboard";
import OwnerBikesPage from "../pages/owner/OwnerBikesPage";
import OwnerBikeFormPage from "../pages/owner/OwnerBikeFormPage";
import OwnerOnboardingPage from "../pages/owner/OwnerOnboardingPage";

import RenterDashboard from "../pages/renter/RenterDashboard";

import AdminGatePage from "../pages/admin/AdminGatePage";
import AdminGateGuard from "../components/admin/AdminGateGuard";
import AdminShell from "../components/admin/AdminShell";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminManagementPage from "../pages/admin/AdminManagementPage";
import BikeApprovalPage from "../pages/admin/BikeApprovalPage";

function AccessMessage({
  title,
  message,
  action = "/",
}) {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#f4f0e8] px-5 py-16">
      <div className="max-w-lg border border-[#ded9cf] bg-white p-9 text-center">
        <h1 className="font-display text-3xl font-bold text-[#202522]">
          {title}
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#77736c]">
          {message}
        </p>

        <Link
          to={action}
          className="mt-7 inline-flex bg-[#f29f32] px-6 py-3 text-sm font-bold text-[#202522] transition hover:bg-[#e58c1c]"
        >
          Continue
        </Link>
      </div>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/consumer" element={<Consumer />} />
      <Route path="/bikes/:bikeId" element={<BikeDetails />} />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Any authenticated user */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/verify-student"
          element={<StudentVerification />}
        />

        <Route
          path="/host"
          element={<OwnerOnboardingPage />}
        />
      </Route>

      {/* Verified students */}
      <Route
        element={
          <ProtectedRoute requireVerifiedStudent />
        }
      >
        <Route
          path="/rent/:bikeId"
          element={<BookingRequestPage />}
        />

        <Route
          path="/my-bookings"
          element={<BookingsPage mode="renter" />}
        />

        <Route
          path="/bookings/:bookingId"
          element={<BookingDetailPage />}
        />

        <Route
          path="/dashboard"
          element={<RenterDashboard />}
        />
      </Route>

      {/* Approved owners */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={["owner"]}
            requireVerifiedStudent
          />
        }
      >
        <Route
          path="/owner"
          element={
            <Navigate
              to="/owner/dashboard"
              replace
            />
          }
        />

        <Route
          path="/owner/dashboard"
          element={<OwnerDashboard />}
        />

        <Route
          path="/owner/bikes"
          element={<OwnerBikesPage />}
        />

        <Route
          path="/owner/bikes/new"
          element={
            <OwnerBikeFormPage mode="create" />
          }
        />

        <Route
          path="/owner/bikes/:bikeId/edit"
          element={
            <OwnerBikeFormPage mode="edit" />
          }
        />

        <Route
          path="/owner/bookings"
          element={<BookingsPage mode="owner" />}
        />

        <Route
          path="/owner/rentals"
          element={<BookingsPage mode="owner" />}
        />
      </Route>

      {/* Admin password entry */}
      <Route
        path="/admin_route"
        element={<AdminGatePage />}
      />

      {/* Admin routes: password cookie + Google admin role */}
      <Route element={<AdminGateGuard />}>
        <Route
          element={
            <ProtectedRoute allowedRoles={["admin"]} />
          }
        >
          <Route element={<AdminShell />}>
            <Route
              path="/admin_route/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin_route/verifications"
              element={
                <AdminManagementPage section="verifications" />
              }
            />

            <Route
              path="/admin_route/bikes"
              element={<BikeApprovalPage />}
            />

            <Route
              path="/admin_route/users"
              element={
                <AdminManagementPage section="users" />
              }
            />

            <Route
              path="/admin_route/owners"
              element={
                <AdminManagementPage section="owners" />
              }
            />

            <Route
              path="/admin_route/rentals"
              element={
                <AdminManagementPage section="rentals" />
              }
            />

            <Route
              path="/admin_route/reports"
              element={
                <AdminManagementPage section="reports" />
              }
            />

            <Route
              path="/admin_route/disputes"
              element={
                <AdminManagementPage section="disputes" />
              }
            />

            <Route
              path="/admin_route/audit-logs"
              element={
                <AdminManagementPage section="audit-logs" />
              }
            />
          </Route>
        </Route>
      </Route>

      {/* Access states */}
      <Route
        path="/unauthorized"
        element={
          <AccessMessage
            title="Access restricted"
            message="Your account does not have permission to access this page."
          />
        }
      />

      <Route
        path="/account-unavailable"
        element={
          <AccessMessage
            title="Account unavailable"
            message="Your account is currently suspended or deactivated. Please contact the Ghumi-Go team."
          />
        }
      />

      {/* Fallback */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}
