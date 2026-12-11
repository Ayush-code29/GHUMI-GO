import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, RefreshCw, Pencil, Trash2, Eye, ToggleLeft, ToggleRight } from "lucide-react";
import OwnerShell from "../../components/owner/OwnerShell";
import { deleteOwnerBike, getOwnerBikeListings, getOwnerApiError, updateOwnerBikeAvailability } from "../../services/ownerApi";

const statusText = (status = "") => status.replaceAll("_", " ");
const statusClass = (status) => {
  if (status === "available") return "bg-[#edf2eb] text-[#49634e]";
  if (status === "rejected") return "bg-[#fff0ed] text-[#a23c31]";
  if (status === "pending_approval") return "bg-[#fff4df] text-[#946016]";
  return "bg-[#f0eeea] text-[#6d6961]";
};

export default function OwnerBikesPage() {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await getOwnerBikeListings();
      setBikes(Array.isArray(result) ? result : result?.bikes || []);
    } catch (err) { setError(getOwnerApiError(err)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleAvailability = async (bike) => {
    setBusyId(bike._id); setError("");
    try {
      const updated = await updateOwnerBikeAvailability(bike._id, bike.status !== "available");
      setBikes((current) => current.map((item) => item._id === bike._id ? updated : item));
    } catch (err) { setError(getOwnerApiError(err)); }
    finally { setBusyId(""); }
  };

  const removeBike = async (bike) => {
    if (!window.confirm(`Delete ${bike.brand} ${bike.model}? This action cannot be undone.`)) return;
    setBusyId(bike._id); setError("");
    try {
      await deleteOwnerBike(bike._id);
      setBikes((current) => current.filter((item) => item._id !== bike._id));
    } catch (err) { setError(getOwnerApiError(err)); }
    finally { setBusyId(""); }
  };

  return (
    <OwnerShell
      title="Your bike listings."
      description="Track approval status, control availability and keep your campus fleet up to date."
      action={
        <Link to="/owner/bikes/new" className="inline-flex items-center gap-2 bg-[#f29f32] px-5 py-3 text-xs font-extrabold text-[#202522]"><Plus size={15} /> Add a bike</Link>
      }
    >
      {error && <div className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {loading ? <div className="grid gap-4 md:grid-cols-2">{[1,2,3,4].map(n => <div key={n} className="h-44 animate-pulse bg-white" />)}</div> :
      bikes.length === 0 ? (
        <div className="border border-[#ded9cf] bg-white px-6 py-16 text-center">
          <Plus size={30} className="mx-auto text-[#94724a]" />
          <h2 className="mt-4 text-xl font-bold text-[#202522]">Your garage is empty</h2>
          <p className="mt-2 text-sm text-[#77736c]">Add your first bike and submit it for admin approval.</p>
          <Link to="/owner/bikes/new" className="mt-6 inline-flex bg-[#f29f32] px-6 py-3 text-xs font-extrabold text-[#202522]">List your first bike</Link>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {bikes.map((bike) => {
            const approved = bike.verificationStatus === "verified";
            const canEdit = ["pending_approval", "rejected"].includes(bike.status);
            const canDelete = canEdit && Number(bike.totalRentals || 0) === 0;
            const available = bike.status === "available";
            return (
              <article key={bike._id} className="overflow-hidden border border-[#ded9cf] bg-white">
                <div className="grid sm:grid-cols-[190px_1fr]">
                  <div className="min-h-44 bg-[#eee9df]">
                    {bike.images?.[0]?.url ? <img src={bike.images[0].url} alt={`${bike.brand} ${bike.model}`} className="h-full min-h-44 w-full object-cover" /> : <div className="flex h-full min-h-44 items-center justify-center text-xs text-[#89847b]">No photo</div>}
                  </div>
                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-1 text-[10px] font-bold capitalize ${statusClass(bike.status)}`}>{statusText(bike.status)}</span>
                      <span className="text-[10px] text-[#89847b]">RC: {statusText(bike.verificationStatus || "pending")}</span>
                    </div>
                    <h2 className="mt-3 text-lg font-extrabold text-[#202522]">{bike.brand} {bike.model}</h2>
                    <p className="mt-1 text-xs text-[#77736c]">{bike.location?.campus}{bike.location?.area ? ` · ${bike.location.area}` : ""}</p>
                    <p className="mt-3 text-lg font-bold text-[#202522]">₹{Number(bike.pricePerDay || 0).toLocaleString("en-IN")} <span className="text-xs font-normal text-[#77736c]">/ day</span></p>
                  </div>
                </div>
                {bike.rejectionReason && <p className="border-t border-[#eee9df] bg-[#fff7f5] px-5 py-3 text-xs text-[#a23c31]">Review note: {bike.rejectionReason}</p>}
                <div className="flex flex-wrap items-center gap-2 border-t border-[#eee9df] p-4">
                  {approved && ["available", "unavailable"].includes(bike.status) && (
                    <button disabled={busyId === bike._id} onClick={() => toggleAvailability(bike)} className="inline-flex items-center gap-2 border border-[#d8d2c8] px-3 py-2.5 text-[11px] font-bold text-[#343832] disabled:opacity-50">
                      {available ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                      {available ? "Mark unavailable" : "Mark available"}
                    </button>
                  )}
                  {canEdit && <Link to={`/owner/bikes/${bike._id}/edit`} className="inline-flex items-center gap-2 border border-[#d8d2c8] px-3 py-2.5 text-[11px] font-bold text-[#343832]"><Pencil size={14} /> Edit listing</Link>}
                  {canDelete && <button disabled={busyId === bike._id} onClick={() => removeBike(bike)} className="inline-flex items-center gap-2 border border-[#ead0cc] px-3 py-2.5 text-[11px] font-bold text-[#a23c31] disabled:opacity-50"><Trash2 size={14} /> Delete</button>}
                  {approved && <Link to={`/bikes/${bike._id}`} className="ml-auto inline-flex items-center gap-2 px-3 py-2.5 text-[11px] font-bold text-[#6f5b40]"><Eye size={14} /> View public listing</Link>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </OwnerShell>
  );
}
