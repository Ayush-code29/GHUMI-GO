
import { Navigate, Route, Routes, Link } from "react-router-dom";

// Public pages
import Home from "../pages/public/Home";
import Consumer from "../pages/public/Consumer";
import BikeDetails from "../pages/public/BikeDetails";

// Authentication pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import StudentVerification from "../pages/auth/StudentVerification";

// Authentication protection
import ProtectedRoute from "../components/auth/ProtectedRoute";

// Phase 3: Booking pages
import BookingRequestPage from "../pages/bookings/BookingRequestPage";
import BookingsPage from "../pages/bookings/BookingsPage";
import BookingDetailPage from "../pages/bookings/BookingDetailPage";

// Phase 4: Owner dashboard
import OwnerDashboard from "../pages/owner/OwnerDashboard";
import OwnerBikesPage from "../pages/owner/OwnerBikesPage";
import OwnerBikeFormPage from "../pages/owner/OwnerBikeFormPage";

// Phase 5: Renter dashboard
import RenterDashboard from "../pages/renter/RenterDashboard";

// Phase 6: Admin dashboard
import AdminShell from "../components/admin/AdminShell";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminManagementPage from "../pages/admin/AdminManagementPage";


function AccessMessage({
  title,
  message,
  action = "/"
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

      {/* =========================================
          PUBLIC ROUTES
      ========================================= */}

      <Route path="/" element={<Home />} />

      <Route path="/consumer" element={<Consumer />} />

      <Route
        path="/bikes/:bikeId"
        element={<BikeDetails />}
      />


      {/* =========================================
          AUTHENTICATION ROUTES
      ========================================= */}

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />


      {/* =========================================
          AUTHENTICATED ROUTES
      ========================================= */}

      <Route element={<ProtectedRoute />}>
        <Route
          path="/verify-student"
          element={<StudentVerification />}
        />
      </Route>


      {/* =========================================
          VERIFIED STUDENT ROUTES
      ========================================= */}

      <Route
        element={
          <ProtectedRoute requireVerifiedStudent />
        }
      >

        {/* Phase 3: Renter booking workflow */}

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


        {/* Phase 5: Renter dashboard */}

        <Route
          path="/dashboard"
          element={<RenterDashboard />}
        />

      </Route>


      {/* =========================================
          PHASE 4: OWNER ROUTES
      ========================================= */}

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

        {/* Owner bike management */}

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

        {/* Owner bookings and rentals */}

        <Route
          path="/owner/bookings"
          element={<BookingsPage mode="owner" />}
        />

        <Route
          path="/owner/rentals"
          element={<BookingsPage mode="owner" />}
        />

      </Route>


      {/* =========================================
          PHASE 6: ADMIN ROUTES
      ========================================= */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={["admin"]}
          />
        }
      >

        {/* Admin root redirect */}

        <Route
          path="/admin"
          element={
            <Navigate
              to="/admin/dashboard"
              replace
            />
          }
        />

        {/* Admin layout with sidebar and header */}

        <Route element={<AdminShell />}>

          {/* Admin overview */}

          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />

          {/* Student and owner verification */}

          <Route
            path="/admin/verifications"
            element={
              <AdminManagementPage
                section="verifications"
              />
            }
          />

          {/* Bike approvals */}

          <Route
            path="/admin/bikes"
            element={
              <AdminManagementPage
                section="bikes"
              />
            }
          />

          {/* User management */}

          <Route
            path="/admin/users"
            element={
              <AdminManagementPage
                section="users"
              />
            }
          />

          {/* Owner management */}

          <Route
            path="/admin/owners"
            element={
              <AdminManagementPage
                section="owners"
              />
            }
          />

          {/* All platform rentals */}

          <Route
            path="/admin/rentals"
            element={
              <AdminManagementPage
                section="rentals"
              />
            }
          />

          {/* Reports */}

          <Route
            path="/admin/reports"
            element={
              <AdminManagementPage
                section="reports"
              />
            }
          />

          {/* Disputes */}

          <Route
            path="/admin/disputes"
            element={
              <AdminManagementPage
                section="disputes"
              />
            }
          />

          {/* Admin audit history */}

          <Route
            path="/admin/audit-logs"
            element={
              <AdminManagementPage
                section="audit-logs"
              />
            }
          />

        </Route>

      </Route>


      {/* =========================================
          ACCESS CONTROL PAGES
      ========================================= */}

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


      {/* =========================================
          HOST ENTRY
      ========================================= */}

      <Route
        path="/host"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />


      {/* =========================================
          FALLBACK ROUTE
      ========================================= */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
}
