import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Bike, CalendarDays, IndianRupee, Clock3, RefreshCw } from "lucide-react";
import OwnerShell from "../../components/owner/OwnerShell";
import { getOwnerDashboard, getOwnerApiError } from "../../services/ownerApi";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const title = (value = "") => value.replaceAll("_", " ");

function Stat({ label, value, note, icon: Icon }) {
  return (
    <div className="border border-[#ded9cf] bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-[#77736c]">{label}</p>
        <Icon size={18} className="text-[#94724a]" />
      </div>
      <p className="mt-5 font-display text-3xl font-bold tracking-tight text-[#202522]">{value}</p>
      {note && <p className="mt-2 text-[11px] text-[#89847b]">{note}</p>}
    </div>
  );
}

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setData(await getOwnerDashboard());
    } catch (err) {
      setError(getOwnerApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const bikes = data?.bikes || {};
  const rentals = data?.rentals || {};
  const recent = data?.recentRentals || [];

  return (
    <OwnerShell
      title="Your owner dashboard."
      description="A clear view of your listings, incoming rentals and owner-reported earnings."
      action={
        <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 border border-[#d8d2c8] bg-white px-4 py-3 text-xs font-bold text-[#343832] disabled:opacity-50">
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      }
    >
      {error && <div className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1,2,3,4].map((n) => <div key={n} className="h-36 animate-pulse border border-[#ded9cf] bg-white" />)}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Total bike listings" value={Object.values(bikes).reduce((a,b) => a + b, 0)} note={`${bikes.available || 0} currently available`} icon={Bike} />
            <Stat label="Rental requests" value={rentals.requested || 0} note="Waiting for your response" icon={Clock3} />
            <Stat label="Completed rentals" value={rentals.completed || 0} note="Across your listings" icon={CalendarDays} />
            <Stat label="Reported collections" value={money(data?.ownerReportedCollected)} note="Entered by you; not gateway-verified" icon={IndianRupee} />
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
            <section className="border border-[#ded9cf] bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#94724a]">RECENT ACTIVITY</p>
                  <h2 className="mt-2 text-xl font-bold text-[#202522]">Latest rental activity</h2>
                </div>
                <Link to="/owner/bookings" className="text-xs font-bold text-[#6f5b40] underline underline-offset-4">View all</Link>
              </div>

              {recent.length === 0 ? (
                <div className="py-12 text-center">
                  <CalendarDays size={28} className="mx-auto text-[#aaa397]" />
                  <p className="mt-3 text-sm font-semibold text-[#202522]">No rental activity yet</p>
                  <p className="mt-1 text-xs text-[#89847b]">Your rental requests will appear here.</p>
                </div>
              ) : (
                <div className="mt-5 divide-y divide-[#eee9df]">
                  {recent.map((item) => (
                    <Link key={item._id} to={`/bookings/${item._id}`} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#202522]">{item.bike?.brand} {item.bike?.model}</p>
                        <p className="mt-1 text-xs text-[#77736c]">Renter: {item.renter?.name || "Campus member"}</p>
                        <p className="mt-1 text-[10px] capitalize text-[#94724a]">{title(item.status)}</p>
                      </div>
                      <ArrowUpRight size={17} className="shrink-0 text-[#94724a]" />
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="border border-[#ded9cf] bg-[#202522] p-6 text-white">
              <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#f29f32]">OWNER SUMMARY</p>
              <h2 className="mt-3 text-2xl font-bold">Keep your listings ready.</h2>
              <p className="mt-3 text-sm leading-6 text-white/65">Manage bike availability, respond to students and keep payment records updated after offline transactions.</p>
              <div className="mt-7 space-y-3 border-t border-white/15 pt-5 text-sm">
                <div className="flex justify-between"><span className="text-white/60">Pending approval</span><strong>{bikes.pending_approval || 0}</strong></div>
                <div className="flex justify-between"><span className="text-white/60">Unavailable</span><strong>{bikes.unavailable || 0}</strong></div>
                <div className="flex justify-between"><span className="text-white/60">Pending rental balance</span><strong>{money(data?.pendingRentalBalance)}</strong></div>
              </div>
              <Link to="/owner/bikes" className="mt-7 inline-flex items-center gap-2 bg-[#f29f32] px-5 py-3 text-xs font-extrabold text-[#202522]">Manage your bikes <ArrowUpRight size={15} /></Link>
            </section>
          </div>
        </>
      )}
    </OwnerShell>
  );
}
