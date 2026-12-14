
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users, Bike, CalendarDays, ShieldAlert, Flag, Wallet,
  RefreshCw, ArrowUpRight, Clock3, ShieldCheck
} from "lucide-react";
import { getAdminDashboard, getAdminApiError } from "../../services/adminApi";

const money = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(Number(value || 0));

const cards = [
  { key: "totalUsers", label: "Registered users", icon: Users, tone: "sage" },
  { key: "totalBikes", label: "Registered bikes", icon: Bike, tone: "sand" },
  { key: "pendingVerifications", label: "Pending verifications", icon: ShieldCheck, tone: "orange" },
  { key: "openDisputes", label: "Open disputes", icon: ShieldAlert, tone: "rose" },
  { key: "openReports", label: "Open reports", icon: Flag, tone: "blue" },
];

const tones = {
  sage: "bg-[#edf2eb] text-[#49634e]",
  sand: "bg-[#f4eee4] text-[#94724a]",
  orange: "bg-[#fff3dc] text-[#946016]",
  rose: "bg-[#fff0ed] text-[#a23c31]",
  blue: "bg-[#e9f0f5] text-[#42657d]",
};

const statusName = (value) => String(value || "unknown").replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (quiet = false) => {
    quiet ? setRefreshing(true) : setLoading(true);
    setError("");

    try {
      setData(await getAdminDashboard());
    } catch (err) {
      setError(getAdminApiError(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const rentals = data?.rentals || {};

  const totalRentals = Object.values(rentals).reduce(
    (sum, count) => sum + Number(count || 0),
    0
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#94724a]">
            Platform operations
          </p>

          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#202522] sm:text-4xl">
            Good to see you, Admin.
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#77736c]">
            A live operational snapshot of the Ghumi-Go campus rental network.
          </p>
        </div>

        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 border border-[#d8d2c8] bg-white px-4 py-3 text-xs font-bold text-[#343832] disabled:opacity-60"
        >
          <RefreshCw
            size={14}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh data
        </button>
      </div>

      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#e7c3bd] bg-[#fff4f1] p-4 text-sm text-[#a23c31]">
          <span>{error}</span>

          <button
            onClick={() => load()}
            className="font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(({ key, label, icon: Icon, tone }) => (
          <article
            key={key}
            className="border border-[#ded9cf] bg-white p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#77736c]">
                {label}
              </p>

              <span className={`grid h-9 w-9 place-items-center ${tones[tone]}`}>
                <Icon size={17} />
              </span>
            </div>

            <p className="mt-5 font-display text-3xl font-bold text-[#202522]">
              {loading
                ? "—"
                : Number(data?.[key] || 0).toLocaleString("en-IN")}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-5 grid gap-4 lg:grid-cols-[1.35fr_.8fr]">
        <div className="border border-[#ded9cf] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#94724a]">
                Rental activity
              </p>

              <h3 className="mt-2 font-display text-2xl font-bold text-[#202522]">
                Booking status
              </h3>
            </div>

            <span className="text-xs text-[#77736c]">
              {loading ? "—" : `${totalRentals} total`}
            </span>
          </div>

          <div className="mt-6 space-y-4">
            {Object.entries(rentals).length ? (
              Object.entries(rentals).map(([status, count]) => {
                const percentage = totalRentals
                  ? Math.round((Number(count) / totalRentals) * 100)
                  : 0;

                return (
                  <div key={status}>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-semibold capitalize text-[#4b5049]">
                        {statusName(status)}
                      </span>

                      <span className="tabular-nums text-[#77736c]">
                        {count} · {percentage}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden bg-[#eee9df]">
                      <div
                        className="h-full bg-[#6c8067]"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="py-8 text-center text-sm text-[#89847a]">
                {loading
                  ? "Loading rental activity…"
                  : "No rental activity yet."}
              </p>
            )}
          </div>
        </div>

        <div className="border border-[#ded9cf] bg-[#202522] p-5 text-[#f4f0e8] sm:p-6">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#e8b36b]">
            Offline payment records
          </p>

          <h3 className="mt-3 font-display text-3xl font-bold">
            {loading ? "—" : money(data?.ownerReportedCollected)}
          </h3>

          <p className="mt-2 text-xs leading-5 text-white/55">
            Total rental amount owners have reported as collected.
            This is not independently verified by a payment gateway.
          </p>

          <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#e8b36b]">
            <Wallet size={15} />
            Owner-reported collection
          </div>
        </div>
      </section>

      <section className="mt-5">
        <h3 className="mb-3 font-display text-xl font-bold text-[#202522]">
          Action centre
        </h3>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            [
              "/admin_route/verifications",
              "Review verifications",
              "Check student and owner documents",
              ShieldCheck
            ],
            [
              "/admin_route/bikes",
              "Approve bike listings",
              "Review bikes awaiting approval",
              Bike
            ],
            [
              "/admin_route/reports",
              "Review reports",
              "Handle platform reports",
              Flag
            ],
            [
              "/admin_route/disputes",
              "Resolve disputes",
              "Review rental-related issues",
              ShieldAlert
            ],
          ].map(([to, title, description, Icon]) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center justify-between border border-[#ded9cf] bg-white p-5 transition hover:border-[#c6a16c]"
            >
              <div>
                <p className="font-bold text-[#202522]">
                  {title}
                </p>

                <p className="mt-1 text-xs text-[#89847a]">
                  {description}
                </p>
              </div>

              <span className="grid h-9 w-9 place-items-center bg-[#f4f0e8] text-[#94724a] transition group-hover:bg-[#f29f32] group-hover:text-[#202522]">
                <ArrowUpRight size={17} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <p className="mt-6 flex items-center gap-2 text-[11px] text-[#89847a]">
        <Clock3 size={13} />
        Figures are fetched from the backend and refresh when you use the refresh control.
      </p>
    </div>
  );
}
