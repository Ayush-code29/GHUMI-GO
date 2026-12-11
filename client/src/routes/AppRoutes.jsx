
import {
  Navigate,
  Route,
  Routes,
  Link,
} from "react-router-dom";

import Home from "../pages/public/Home";
import Consumer from "../pages/public/Consumer";
import BikeDetails from "../pages/public/BikeDetails";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import StudentVerification from "../pages/auth/StudentVerification";

import ProtectedRoute from "../components/auth/ProtectedRoute";

// Phase 3: Booking pages
import BookingRequestPage from "../pages/bookings/BookingRequestPage";
import BookingsPage from "../pages/bookings/BookingsPage";
import BookingDetailPage from "../pages/bookings/BookingDetailPage";

// Phase 4: Owner dashboard pages
import OwnerDashboard from "../pages/owner/OwnerDashboard";
import OwnerBikesPage from "../pages/owner/OwnerBikesPage";
import OwnerBikeFormPage from "../pages/owner/OwnerBikeFormPage";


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
          className="mt-7 inline-flex bg-[#f29f32] px-6 py-3 text-sm font-bold text-[#202522]"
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

      {/* ================= PUBLIC ROUTES ================= */}

      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/consumer"
        element={<Consumer />}
      />

      <Route
        path="/bikes/:bikeId"
        element={<BikeDetails />}
      />


      {/* ================= AUTHENTICATION ================= */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />


      {/* ================= AUTHENTICATED ROUTES ================= */}

      <Route element={<ProtectedRoute />}>

        <Route
          path="/verify-student"
          element={<StudentVerification />}
        />

      </Route>


      {/* ================= VERIFIED STUDENT ROUTES ================= */}

      <Route
        element={
          <ProtectedRoute requireVerifiedStudent />
        }
      >

        {/* Phase 3: Rental workflow */}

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

      </Route>


      {/* ================= OWNER ROUTES ================= */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={["owner"]}
            requireVerifiedStudent
          />
        }
      >

        {/* Owner dashboard overview */}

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


        {/* Owner rental requests and history */}

        <Route
          path="/owner/bookings"
          element={<BookingsPage mode="owner" />}
        />

        <Route
          path="/owner/rentals"
          element={<BookingsPage mode="owner" />}
        />

      </Route>


      {/* ================= ACCESS STATES ================= */}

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


      {/* ================= EXISTING HOST ENTRY ================= */}

      <Route
        path="/host"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />


      {/* ================= FALLBACK ================= */}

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
