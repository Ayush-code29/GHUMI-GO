import { useCallback, useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  getMyBookings,
  getOwnerBookings,
  getBookingError,
} from "../../services/bookingApi";

const money = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (value = "") => {
  return value.replaceAll("_", " ");
};

const statusStyle = (status) => {
  const styles = {
    requested: "bg-[#fff4df] text-[#946016]",
    accepted: "bg-[#edf2eb] text-[#49634e]",
    active: "bg-[#e9f0f5] text-[#42657d]",
    return_requested: "bg-[#fff4df] text-[#946016]",
    completed: "bg-[#edf2eb] text-[#49634e]",
    rejected: "bg-[#fff0ed] text-[#a23c31]",
    cancelled_by_renter: "bg-[#f0eeea] text-[#6d6961]",
    cancelled_by_owner: "bg-[#f0eeea] text-[#6d6961]",
    cancelled_by_admin: "bg-[#f0eeea] text-[#6d6961]",
  };

  return (
    styles[status] ||
    "bg-[#f0eeea] text-[#6d6961]"
  );
};

export default function BookingsPage({
  mode = "renter",
}) {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const isOwner = mode === "owner";

  const loadBookings = useCallback(
    async (quiet = false) => {
      if (quiet) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const result = isOwner
          ? await getOwnerBookings({
              page: 1,
              limit: 50,
            })
          : await getMyBookings({
              page: 1,
              limit: 50,
            });

        setBookings(
          Array.isArray(result)
            ? result
            : result?.items || []
        );
      } catch (err) {
        setError(getBookingError(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [isOwner]
  );

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  return (
    <main className="min-h-[75vh] bg-[#f4f0e8] px-5 pb-20 pt-28 sm:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page heading */}
        <div className="flex flex-wrap items-end justify-between gap-4">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#94724a]">
              Ghumi-Go / Rentals
            </p>

            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#202522]">
              {isOwner ? "Owner rentals" : "My rentals"}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#77736c]">
              {isOwner
                ? "Review incoming requests and manage all your active and completed rentals."
                : "Track your rental requests, upcoming rides and completed bookings."}
            </p>
          </div>

          <button
            onClick={() => loadBookings(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 border border-[#d8d2c8] bg-white px-4 py-3 text-xs font-bold text-[#343832] hover:border-[#b9a58a]"
          >
            <RefreshCw
              size={14}
              className={
                refreshing ? "animate-spin" : ""
              }
            />

            Refresh
          </button>

        </div>

        {/* Error */}
        {error && (
          <div className="mt-7 border border-[#e7c3bd] bg-[#fff4f1] p-4 text-sm text-[#a23c31]">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="mt-8 grid gap-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse border border-[#ded9cf] bg-white"
              />
            ))}
          </div>
        ) : bookings.length === 0 ? (

          /* Empty state */
          <div className="mt-9 border border-[#ded9cf] bg-white px-6 py-16 text-center">

            <Clock3
              size={34}
              className="mx-auto text-[#9b927f]"
            />

            <h2 className="mt-5 text-xl font-bold text-[#202522]">
              {isOwner
                ? "No rentals yet"
                : "No rentals yet"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77736c]">
              {isOwner
                ? "When a student requests one of your approved bikes, it will appear here."
                : "Explore available campus bikes and send your first rental request."}
            </p>

            {!isOwner && (
              <Link
                to="/consumer"
                className="mt-6 inline-flex bg-[#f29f32] px-6 py-3 text-sm font-bold text-[#202522]"
              >
                Explore bikes
              </Link>
            )}

          </div>
        ) : (

          /* Booking list */
          <div className="mt-8 space-y-4">

            {bookings.map((booking) => {
              const bike = booking.bike || {};

              const other = isOwner
                ? booking.renter
                : booking.owner;

              const pricing =
                booking.agreedPricing?.totalAmount != null
                  ? booking.agreedPricing
                  : booking.pricing;

              return (
                <article
                  key={booking._id}
                  className="grid gap-5 border border-[#ded9cf] bg-white p-5 sm:grid-cols-[150px_minmax(0,1fr)_auto] sm:items-center sm:p-6"
                >

                  {/* Bike image */}
                  <div className="aspect-[4/3] overflow-hidden bg-[#eee9df]">

                    {bike.images?.[0]?.url ? (
                      <img
                        src={bike.images[0].url}
                        alt={`${bike.brand || "Bike"} ${bike.model || ""}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-[#827d73]">
                        No image
                      </div>
                    )}

                  </div>

                  {/* Booking details */}
                  <div className="min-w-0">

                    <div className="flex flex-wrap items-center gap-2">

                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold capitalize ${statusStyle(
                          booking.status
                        )}`}
                      >
                        {formatStatus(booking.status)}
                      </span>

                      <span className="text-[10px] text-[#8a8479]">
                        {booking.bookingNumber}
                      </span>

                    </div>

                    <h2 className="mt-3 text-lg font-extrabold text-[#202522]">
                      {bike.brand} {bike.model}
                    </h2>

                    <p className="mt-1 text-xs text-[#77736c]">
                      {isOwner ? "Renter" : "Owner"}:{" "}
                      {other?.name || "Campus member"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#77736c]">

                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} />

                        {formatDate(booking.startDate)}
                        {" – "}
                        {formatDate(booking.endDate)}
                      </span>

                      <span>
                        {money(
                          pricing?.totalAmount ??
                          booking.pricing?.totalAmount
                        )}{" "}
                        estimated total
                      </span>

                    </div>

                  </div>

                  {/* Action */}
                  <Link
                    to={`/bookings/${booking._id}`}
                    className="inline-flex items-center justify-center gap-2 bg-[#202522] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#343c35]"
                  >
                    Manage rental

                    <ArrowUpRight size={15} />
                  </Link>

                </article>
              );
            })}

          </div>
        )}

      </div>
    </main>
  );
}