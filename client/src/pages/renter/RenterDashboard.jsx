import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowRight,
  Bike,
  CalendarDays,
  CheckCircle2,
  Clock3,
  IndianRupee,
  RefreshCw,
  Route,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  getRenterDashboard,
  getRenterApiError,
} from "../../services/renterApi";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

const dateLabel = (value) => {
  if (!value) return "Date not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not available";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusLabel = (status = "") =>
  status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const statusClass = (status) => {
  const classes = {
    requested: "bg-[#fff3dc] text-[#946016]",
    accepted: "bg-[#edf2eb] text-[#49634e]",
    handover: "bg-[#edf2eb] text-[#49634e]",
    active: "bg-[#e9f0f5] text-[#42657d]",
    return_requested: "bg-[#fff3dc] text-[#946016]",
    completed: "bg-[#edf2eb] text-[#49634e]",
    rejected: "bg-[#fff0ed] text-[#a23c31]",
    disputed: "bg-[#fff0ed] text-[#a23c31]",
    cancelled_by_renter: "bg-[#f0eeea] text-[#6d6961]",
    cancelled_by_owner: "bg-[#f0eeea] text-[#6d6961]",
    cancelled_by_admin: "bg-[#f0eeea] text-[#6d6961]",
  };
  return classes[status] || "bg-[#f0eeea] text-[#6d6961]";
};

function StatCard({ icon: Icon, label, value, detail, tone = "sage" }) {
  const tones = {
    sage: "bg-[#edf2eb] text-[#49634e]",
    sand: "bg-[#f4eee4] text-[#94724a]",
    blue: "bg-[#e9f0f5] text-[#42657d]",
    orange: "bg-[#fff3dc] text-[#946016]",
  };

  return (
    <article className="border border-[#ded9cf] bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#77736c]">{label}</p>
          <p className="mt-3 font-display text-3xl font-bold tracking-tight text-[#202522]">
            {value}
          </p>
        </div>
        <span className={`grid h-10 w-10 shrink-0 place-items-center ${tones[tone]}`}>
          <Icon size={19} strokeWidth={1.8} />
        </span>
      </div>
      {detail ? <p className="mt-3 text-xs leading-5 text-[#89847a]">{detail}</p> : null}
    </article>
  );
}

function LoadingCard() {
  return <div className="h-36 animate-pulse border border-[#ded9cf] bg-white" />;
}

function RentalRow({ booking }) {
  const bike = booking.bike || {};
  const pricing = booking.agreedPricing?.totalAmount != null
    ? booking.agreedPricing
    : booking.pricing;
  const amount = pricing?.totalAmount ?? pricing?.rentalAmount ?? 0;
  const imageUrl = bike.images?.[0]?.url;

  return (
    <article className="grid gap-4 border-b border-[#e9e4da] py-5 last:border-b-0 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center">
      <div className="aspect-[4/3] overflow-hidden bg-[#eee9df] sm:aspect-[4/3]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`${bike.brand || "Bike"} ${bike.model || ""}`.trim()}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-[#827d73]">
            <Bike size={22} />
          </div>
        )}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-display text-lg font-bold text-[#202522]">
            {[bike.brand, bike.model].filter(Boolean).join(" ") || "Campus bike rental"}
          </h3>
          <span className={`px-2.5 py-1 text-[10px] font-bold capitalize ${statusClass(booking.status)}`}>
            {statusLabel(booking.status)}
          </span>
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#77736c]">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={13} /> {dateLabel(booking.startDate)} – {dateLabel(booking.endDate)}
          </span>
          <span>Booking #{booking.bookingNumber || String(booking._id || "").slice(-6).toUpperCase()}</span>
        </p>
        <p className="mt-2 text-sm font-semibold text-[#343832]">{money(amount)}</p>
      </div>

      <Link
        to={`/bookings/${booking._id}`}
        className="inline-flex items-center justify-center gap-2 border border-[#d8d2c8] px-4 py-3 text-xs font-bold text-[#343832] transition hover:border-[#b9a58a] hover:bg-[#faf8f4]"
      >
        View details <ArrowRight size={14} />
      </Link>
    </article>
  );
}

export default function RenterDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const result = await getRenterDashboard();
      setDashboard(result || {});
    } catch (err) {
      setError(getRenterApiError(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const summary = dashboard?.summary || {};
  const activeRentals = Array.isArray(dashboard?.activeRentals)
    ? dashboard.activeRentals
    : [];
  const recentRentals = Array.isArray(dashboard?.recentRentals)
    ? dashboard.recentRentals
    : [];

  const totalBookings = useMemo(
    () => Object.values(summary).reduce((total, item) => total + Number(item?.count || 0), 0),
    [summary]
  );
  const completedCount = Number(summary.completed?.count || 0);
  const activeCount = activeRentals.length;
  const totalDays = useMemo(
    () => Object.values(summary).reduce((total, item) => total + Number(item?.days || 0), 0),
    [summary]
  );

  const firstName = user?.name?.trim()?.split(/\s+/)[0] || "there";

  return (
    <main className="min-h-[75vh] bg-[#f4f0e8] px-5 pb-20 pt-28 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#94724a]">
              Ghumi-Go / Your account
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#202522] sm:text-5xl">
              Your rides, {firstName}.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#77736c]">
              One place to track your campus rentals, upcoming rides and rental spending.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/consumer"
              className="inline-flex items-center gap-2 bg-[#f29f32] px-5 py-3 text-xs font-bold text-[#202522] transition hover:bg-[#e99525]"
            >
              <Bike size={15} /> Find a bike
            </Link>
            <button
              type="button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 border border-[#d8d2c8] bg-white px-4 py-3 text-xs font-bold text-[#343832] disabled:opacity-60"
            >
              <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </div>

        {error ? (
          <div className="mt-8 flex flex-col gap-3 border border-[#e7c3bd] bg-[#fff4f1] p-5 text-sm text-[#a23c31] sm:flex-row sm:items-center sm:justify-between">
            <p>{error}</p>
            <button onClick={() => loadDashboard()} className="font-bold underline underline-offset-4">
              Try again
            </button>
          </div>
        ) : null}

        <section className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {loading ? (
            <><LoadingCard /><LoadingCard /><LoadingCard /><LoadingCard /></>
          ) : (
            <>
              <StatCard icon={Route} label="Total bookings" value={totalBookings} detail={`${totalDays} rental day${totalDays === 1 ? "" : "s"} booked so far`} tone="sand" />
              <StatCard icon={Clock3} label="Active rentals" value={activeCount} detail="Accepted, handover or ongoing rentals" tone="blue" />
              <StatCard icon={CheckCircle2} label="Completed rentals" value={completedCount} detail="Rides successfully completed" tone="sage" />
              <StatCard icon={IndianRupee} label="Total rental spending" value={money(dashboard?.totalRentalSpending)} detail="Based on completed rental amounts" tone="orange" />
            </>
          )}
        </section>

        <section className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_.9fr]">
          <div className="border border-[#ded9cf] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#94724a]">On the move</p>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#202522]">Active rentals</h2>
              </div>
              <Link to="/my-bookings" className="inline-flex items-center gap-1 text-xs font-bold text-[#6b705f] hover:text-[#202522]">
                All bookings <ArrowRight size={14} />
              </Link>
            </div>

            {loading ? (
              <div className="mt-5 space-y-3"><div className="h-20 animate-pulse bg-[#f4f0e8]" /><div className="h-20 animate-pulse bg-[#f4f0e8]" /></div>
            ) : activeRentals.length ? (
              <div className="mt-3">
                {activeRentals.slice(0, 4).map((booking) => (
                  <RentalRow key={booking._id} booking={booking} />
                ))}
              </div>
            ) : (
              <div className="mt-5 border border-dashed border-[#d8d2c8] bg-[#faf8f4] px-5 py-9 text-center">
                <Bike size={26} className="mx-auto text-[#9b927f]" />
                <h3 className="mt-3 font-display text-lg font-bold text-[#202522]">No active rides right now</h3>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#77736c]">Once an owner accepts your request, your rental will show up here.</p>
                <Link to="/consumer" className="mt-5 inline-flex items-center gap-2 bg-[#f29f32] px-5 py-3 text-xs font-bold text-[#202522]">Explore bikes <ArrowRight size={14} /></Link>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="border border-[#ded9cf] bg-white p-5 sm:p-6">
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#94724a]">Payment overview</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#202522]">Your payments</h2>
              <div className="mt-6 flex items-center justify-between gap-3 border-b border-[#e9e4da] pb-4">
                <span className="flex items-center gap-2 text-xs text-[#77736c]"><Wallet size={15} /> Owner-reported paid</span>
                <strong className="text-lg text-[#202522]">{loading ? "—" : money(dashboard?.totalOwnerReportedPaid)}</strong>
              </div>
              <p className="mt-4 text-[11px] leading-5 text-[#89847a]">
                Payment totals are recorded by bike owners for offline cash/UPI transactions. They are not independently verified by a payment gateway.
              </p>
            </div>

            <div className="border border-[#ded9cf] bg-[#202522] p-5 text-[#f4f0e8] sm:p-6">
              <span className="grid h-9 w-9 place-items-center bg-white/10 text-[#e8b36b]"><ShieldCheck size={18} /></span>
              <h2 className="mt-4 font-display text-xl font-bold">Campus rides, with clarity.</h2>
              <p className="mt-2 text-xs leading-5 text-white/65">Keep your booking details, handover updates and rental history in one place.</p>
              <Link to="/my-bookings" className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#f2b35e] hover:text-white">View rental history <ArrowRight size={14} /></Link>
            </div>
          </div>
        </section>

        <section className="mt-5 border border-[#ded9cf] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#94724a]">Your activity</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#202522]">Recent rentals</h2>
            </div>
            <Link to="/my-bookings" className="inline-flex items-center gap-1 text-xs font-bold text-[#6b705f] hover:text-[#202522]">View all <ArrowRight size={14} /></Link>
          </div>

          {loading ? (
            <div className="mt-5 space-y-3"><div className="h-20 animate-pulse bg-[#f4f0e8]" /><div className="h-20 animate-pulse bg-[#f4f0e8]" /></div>
          ) : recentRentals.length ? (
            <div className="mt-3">
              {recentRentals.slice(0, 5).map((booking) => <RentalRow key={booking._id} booking={booking} />)}
            </div>
          ) : (
            <div className="mt-5 py-10 text-center">
              <CalendarDays size={26} className="mx-auto text-[#9b927f]" />
              <p className="mt-3 text-sm font-semibold text-[#343832]">Your rental activity will appear here.</p>
              <Link to="/consumer" className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#946016]">Browse available bikes <ArrowRight size={14} /></Link>
            </div>
          )}
        </section>

        <p className="mt-5 flex items-center gap-2 text-[11px] text-[#89847a]">
          <ArrowDownRight size={14} /> Dashboard figures update when you refresh the page.
        </p>
      </div>
    </main>
  );
}
