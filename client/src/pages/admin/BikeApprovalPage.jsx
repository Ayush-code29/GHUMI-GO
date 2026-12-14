
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bike,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  getAdminBikes,
  approveAdminBike,
  rejectAdminBike,
  getAdminApiError,
} from "../../services/adminApi";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";

const statusLabel = (value) =>
  String(value || "unknown")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

function Status({ value }) {
  const normalized = String(value || "unknown").toLowerCase();

  const positive = [
    "verified",
    "available",
    "approved"
  ].includes(normalized);

  const negative = [
    "rejected",
    "suspended"
  ].includes(normalized);

  return (
    <span
      className={`inline-flex px-2.5 py-1 text-[10px] font-bold ${
        positive
          ? "bg-[#edf2eb] text-[#49634e]"
          : negative
            ? "bg-[#fff0ed] text-[#a23c31]"
            : "bg-[#fff3dc] text-[#946016]"
      }`}
    >
      {statusLabel(value)}
    </span>
  );
}

export default function BikeApprovalPage() {
  const [bikes, setBikes] = useState([]);
  const [meta, setMeta] = useState(null);

  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getAdminBikes({
        page,
        limit: 10,
        status: "pending_approval",
      });

      setBikes(
        Array.isArray(result.items)
          ? result.items
          : []
      );

      setMeta(result.meta || null);
    } catch (requestError) {
      setError(getAdminApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Number(
    meta?.totalPages || meta?.pages || 0
  );

  const totalItems = Number(
    meta?.total || meta?.totalItems || 0
  );

  const handleApprove = async (bike) => {
    const bikeId = bike?._id;

    if (!bikeId || busyId) return;

    const confirmed = window.confirm(
      `Approve ${bike.brand || "this bike"} ${bike.model || "listing"}? It will become visible in public listings.`
    );

    if (!confirmed) return;

    setBusyId(bikeId);
    setError("");
    setNotice("");

    try {
      await approveAdminBike(bikeId);

      setNotice(
        `${bike.brand || "Bike"} ${bike.model || "listing"} approved successfully.`
      );

      await load();
    } catch (requestError) {
      setError(getAdminApiError(requestError));
    } finally {
      setBusyId("");
    }
  };

  const handleReject = async (bike) => {
    const bikeId = bike?._id;

    if (!bikeId || busyId) return;

    const reason = window.prompt(
      "Enter the reason for rejecting this bike listing:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      window.alert("A rejection reason is required.");
      return;
    }

    setBusyId(bikeId);
    setError("");
    setNotice("");

    try {
      await rejectAdminBike(bikeId, reason.trim());

      setNotice(
        `${bike.brand || "Bike"} ${bike.model || "listing"} rejected.`
      );

      await load();
    } catch (requestError) {
      setError(getAdminApiError(requestError));
    } finally {
      setBusyId("");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#94724a]">
            Platform operations
          </p>

          <h2 className="mt-2 flex items-center gap-3 font-display text-3xl font-bold tracking-tight text-[#202522]">
            <Bike size={26} />
            Bike approvals
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77736c]">
            Review pending bike listings. A bike can be approved only after its RC document has been verified.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 border border-[#d8d2c8] bg-white px-4 py-3 text-xs font-bold text-[#343832] disabled:opacity-60"
        >
          <RefreshCw
            size={14}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#ded9cf] bg-white p-4">
        <div>
          <p className="text-xs font-bold text-[#343832]">
            Pending listing queue
          </p>

          <p className="mt-1 text-[11px] text-[#89847a]">
            {loading
              ? "Loading pending bikes…"
              : `${totalItems} bike listing(s) awaiting review`}
          </p>
        </div>

        <Link
          to="/admin_route/verifications?type=bike_rc&status=pending"
          className="inline-flex items-center gap-2 border border-[#ded9cf] px-3 py-2 text-xs font-bold text-[#565b53] transition hover:border-[#c6a16c]"
        >
          <ShieldCheck size={14} />
          Open RC verification queue
          <ExternalLink size={12} />
        </Link>
      </div>

      {notice && (
        <p
          role="status"
          className="mt-4 border border-[#cbd9c9] bg-[#edf2eb] p-3 text-xs font-semibold text-[#49634e]"
        >
          {notice}
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#e7c3bd] bg-[#fff4f1] p-4 text-sm text-[#a23c31]"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={load}
            className="font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {loading ? (
          <div className="border border-[#ded9cf] bg-white px-5 py-14 text-center text-sm text-[#89847a]">
            Loading pending bike listings…
          </div>
        ) : bikes.length === 0 ? (
          <div className="border border-[#ded9cf] bg-white px-5 py-14 text-center">
            <Bike
              size={28}
              className="mx-auto text-[#b0a99c]"
            />

            <h3 className="mt-4 font-display text-xl font-bold text-[#202522]">
              No pending bike listings
            </h3>

            <p className="mt-2 text-sm text-[#89847a]">
              New owner submissions will appear here after they are received.
            </p>
          </div>
        ) : (
          bikes.map((bike) => {
            const rcVerified =
              bike.verificationStatus === "verified";

            const rcNeedsReview = [
              "pending",
              "under_review"
            ].includes(bike.verificationStatus);

            const verificationQueueStatus =
              bike.verificationStatus === "under_review"
                ? "under_review"
                : "pending";

            return (
              <article
                key={bike._id}
                className="border border-[#ded9cf] bg-white p-4 sm:p-5"
              >
                <div className="flex flex-col gap-5 lg:flex-row">
                  <div className="flex min-w-0 flex-1 gap-4">
                    {bike.images?.[0]?.url ? (
                      <img
                        src={bike.images[0].url}
                        alt={`${bike.brand || "Bike"} ${bike.model || ""}`}
                        className="h-24 w-32 shrink-0 bg-[#f4f0e8] object-cover sm:h-28 sm:w-40"
                      />
                    ) : (
                      <div className="grid h-24 w-32 shrink-0 place-items-center bg-[#f4f0e8] text-[#a49b8d] sm:h-28 sm:w-40">
                        <Bike size={28} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-bold text-[#202522]">
                        {bike.brand} {bike.model}
                      </h3>

                      <p className="mt-1 text-xs text-[#89847a]">
                        {bike.modelYear || "—"} ·{" "}
                        {statusLabel(bike.bikeType)} ·{" "}
                        {statusLabel(bike.fuelType)}
                      </p>

                      <p className="mt-3 text-sm font-bold text-[#343832]">
                        {money(bike.pricePerDay)}{" "}
                        <span className="font-normal text-[#89847a]">
                          / day
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-[#77736c]">
                        {bike.location?.campus || "Campus not specified"}
                        {bike.location?.area
                          ? ` · ${bike.location.area}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:w-[330px] lg:shrink-0">
                    <div className="bg-[#faf9f6] p-3">
                      <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#9a9387]">
                        Owner
                      </p>

                      <p className="mt-2 text-xs font-bold text-[#343832]">
                        {bike.owner?.name || "Unknown owner"}
                      </p>

                      <p className="mt-1 break-all text-[10px] text-[#89847a]">
                        {bike.owner?.email || "—"}
                      </p>
                    </div>

                    <div className="bg-[#faf9f6] p-3">
                      <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#9a9387]">
                        Submitted
                      </p>

                      <p className="mt-2 text-xs font-semibold text-[#343832]">
                        {formatDate(bike.createdAt)}
                      </p>
                    </div>

                    <div className="bg-[#faf9f6] p-3">
                      <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#9a9387]">
                        Listing status
                      </p>

                      <div className="mt-2">
                        <Status value={bike.status} />
                      </div>
                    </div>

                    <div className="bg-[#faf9f6] p-3">
                      <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#9a9387]">
                        RC verification
                      </p>

                      <div className="mt-2">
                        <Status value={bike.verificationStatus} />
                      </div>
                    </div>
                  </div>
                </div>

                {bike.description && (
                  <p className="mt-4 border-t border-[#eee9df] pt-4 text-xs leading-6 text-[#77736c]">
                    {bike.description}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee9df] pt-4">
                  {rcVerified ? (
                    <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#49634e]">
                      <ShieldCheck size={15} />
                      RC verified. This listing is ready for admin approval.
                    </p>
                  ) : rcNeedsReview ? (
                    <div>
                      <p className="text-xs font-semibold text-[#946016]">
                        RC document needs verification before listing approval.
                      </p>

                      <Link
                        to={`/admin_route/verifications?type=bike_rc&status=${verificationQueueStatus}`}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#946016] underline underline-offset-4"
                      >
                        Review this RC submission
                        <ExternalLink size={12} />
                      </Link>
                    </div>
                  ) : (
                    <p className="text-xs font-semibold text-[#a23c31]">
                      RC verification is {statusLabel(bike.verificationStatus)}.
                      The listing cannot be approved yet.
                    </p>
                  )}

                  {rcVerified && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === bike._id || Boolean(busyId)}
                        onClick={() => handleReject(bike)}
                        className="inline-flex items-center gap-2 border border-[#ebd0ca] bg-[#fff0ed] px-3 py-2.5 text-xs font-bold text-[#a23c31] disabled:opacity-50"
                      >
                        <X size={14} />
                        Reject listing
                      </button>

                      <button
                        type="button"
                        disabled={busyId === bike._id || Boolean(busyId)}
                        onClick={() => handleApprove(bike)}
                        className="inline-flex items-center gap-2 border border-[#cbd9c9] bg-[#edf2eb] px-3 py-2.5 text-xs font-bold text-[#49634e] disabled:opacity-50"
                      >
                        <Check size={14} />
                        {busyId === bike._id
                          ? "Processing…"
                          : "Approve listing"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#ded9cf] bg-white px-4 py-3">
        <p className="text-[10px] text-[#89847a]">
          Page {page}
          {totalPages ? ` of ${totalPages}` : ""}
          {totalItems ? ` · ${totalItems} pending listings` : ""}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() =>
              setPage((current) => Math.max(1, current - 1))
            }
            className="inline-flex items-center gap-1 border border-[#ded9cf] px-3 py-2 text-xs font-bold disabled:opacity-40"
          >
            <ChevronLeft size={14} />
            Previous
          </button>

          <button
            type="button"
            disabled={
              loading ||
              (totalPages
                ? page >= totalPages
                : bikes.length < 10)
            }
            onClick={() =>
              setPage((current) => current + 1)
            }
            className="inline-flex items-center gap-1 border border-[#ded9cf] px-3 py-2 text-xs font-bold disabled:opacity-40"
          >
            Next
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
