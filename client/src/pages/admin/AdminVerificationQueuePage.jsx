
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  FileText,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  X
} from "lucide-react";

import {
  getAdminVerificationQueue,
  getAdminVerificationDocumentPreview,
  reviewAdminVerification,
  getAdminVerificationApiError
} from "../../services/adminVerificationApi";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
      })
    : "—";

const humanize = (value) =>
  String(value || "unknown")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );

const formatBytes = (bytes) => {
  const size = Number(bytes || 0);

  if (!size) return "File size unavailable";

  if (size < 1024 * 1024) {
    return `${Math.round(size / 1024)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

function Status({ value }) {
  const normalized = String(value || "unknown").toLowerCase();

  const positive = [
    "verified",
    "approved"
  ].includes(normalized);

  const negative = [
    "rejected",
    "expired"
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
      {humanize(value)}
    </span>
  );
}

export default function AdminVerificationQueuePage() {
  const [searchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);

  const [page, setPage] = useState(1);

  const [status, setStatus] = useState(
    searchParams.get("status") || "pending"
  );

  const [type, setType] = useState(
    searchParams.get("type") || ""
  );

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [previewLoadingId, setPreviewLoadingId] = useState("");

  const [preview, setPreview] = useState(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        page,
        limit: 10
      };

      if (status) params.status = status;
      if (type) params.type = type;

      const result = await getAdminVerificationQueue(params);

      setItems(result.items || []);
      setMeta(result.meta || null);
    } catch (requestError) {
      setError(
        getAdminVerificationApiError(requestError)
      );
    } finally {
      setLoading(false);
    }
  }, [page, status, type]);

  useEffect(() => {
    load();
  }, [load]);

  // Open secure document preview
  const openDocument = async (item) => {
    const id = item?._id;

    if (!id || previewLoadingId) return;

    setPreviewLoadingId(id);
    setError("");

    try {
      const result =
        await getAdminVerificationDocumentPreview(id);

      setPreview({
        ...result,

        applicant:
          item.applicantName ||
          item.user?.name ||
          "Applicant",

        documentType:
          item.documentType ||
          item.type
      });
    } catch (requestError) {
      setError(
        getAdminVerificationApiError(requestError)
      );
    } finally {
      setPreviewLoadingId("");
    }
  };

  // Approve / reject verification
  const performReview = async (item, action) => {
    if (!item?._id || busyId) return;

    let reason = "";

    if (action === "reject") {
      const answer = window.prompt(
        "Enter the reason for rejecting this verification:"
      );

      if (answer === null) return;

      if (!answer.trim()) {
        window.alert("A rejection reason is required.");
        return;
      }

      reason = answer.trim();
    } else {
      const confirmed = window.confirm(
        "Approve this document verification?"
      );

      if (!confirmed) return;
    }

    setBusyId(item._id);
    setError("");
    setNotice("");

    try {
      await reviewAdminVerification(
        item._id,
        action,
        reason
      );

      setNotice(
        `${item.applicantName || item.user?.name || "Applicant"} verification ${
          action === "approve" ? "approved" : "rejected"
        }.`
      );

      setPreview(null);

      await load();
    } catch (requestError) {
      setError(
        getAdminVerificationApiError(requestError)
      );
    } finally {
      setBusyId("");
    }
  };

  const totalPages = Number(
    meta?.pages || meta?.totalPages || 0
  );

  const total = Number(
    meta?.total || meta?.totalItems || 0
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#94724a]">
            Platform operations
          </p>

          <h2 className="mt-2 flex items-center gap-3 font-display text-3xl font-bold tracking-tight text-[#202522]">
            <ShieldCheck size={26} />
            Verification queue
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77736c]">
            Inspect owner identity documents, student IDs and
            bike RC documents before approving submissions.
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

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#ded9cf] bg-white p-4">
        <div>
          <p className="text-xs font-bold text-[#343832]">
            Submitted documents
          </p>

          <p className="mt-1 text-[11px] text-[#89847a]">
            {loading
              ? "Loading queue…"
              : `${total} matching submission(s)`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
            className="h-10 border border-[#e4dfd5] bg-[#faf9f6] px-3 text-xs text-[#4c514a]"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under review</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={type}
            onChange={(event) => {
              setPage(1);
              setType(event.target.value);
            }}
            className="h-10 border border-[#e4dfd5] bg-[#faf9f6] px-3 text-xs text-[#4c514a]"
          >
            <option value="">All document types</option>
            <option value="owner">Owner identity</option>
            <option value="student_id">Student ID</option>
            <option value="aadhaar">Aadhaar</option>
            <option value="government_id">Government ID</option>
            <option value="driving_license">Driving licence</option>
            <option value="bike_rc">Bike RC</option>
          </select>
        </div>
      </div>

      {/* Messages */}
      {notice && (
        <p className="mt-4 border border-[#cbd9c9] bg-[#edf2eb] p-3 text-xs font-semibold text-[#49634e]">
          {notice}
        </p>
      )}

      {error && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#e7c3bd] bg-[#fff4f1] p-4 text-sm text-[#a23c31]">
          <span>{error}</span>

          <button
            onClick={load}
            className="font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Verification cards */}
      <div className="mt-5 space-y-4">
        {loading ? (
          <div className="border border-[#ded9cf] bg-white px-5 py-14 text-center text-sm text-[#89847a]">
            Loading verification submissions…
          </div>
        ) : items.length === 0 ? (
          <div className="border border-[#ded9cf] bg-white px-5 py-14 text-center">
            <FileText
              size={28}
              className="mx-auto text-[#b0a99c]"
            />

            <h3 className="mt-4 font-display text-xl font-bold text-[#202522]">
              No submissions found
            </h3>

            <p className="mt-2 text-sm text-[#89847a]">
              Try changing the status or document type filter.
            </p>
          </div>
        ) : (
          items.map((item) => {
            const applicant =
              item.applicantName ||
              item.user?.name ||
              "Applicant";

            const isReviewable = [
              "pending",
              "under_review"
            ].includes(item.status);

            const bikeImages = (
              item.bike?.images || []
            )
              .map((image) => image?.url)
              .filter(Boolean);

            return (
              <article
                key={item._id}
                className="border border-[#ded9cf] bg-white p-4 sm:p-5"
              >
                {/* Applicant */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#9a9387]">
                      Applicant
                    </p>

                    <h3 className="mt-1 font-display text-xl font-bold text-[#202522]">
                      {applicant}
                    </h3>

                    <p className="mt-1 text-xs text-[#89847a]">
                      {item.user?.email || "Email unavailable"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Status value={item.status} />

                    <span className="border border-[#eee9df] px-2.5 py-1 text-[10px] font-bold text-[#69645c]">
                      {humanize(item.type)}
                    </span>
                  </div>
                </div>

                {/* Owner document type */}
                {item.type === "owner" && (
                  <p className="mt-3 text-xs text-[#77736c]">
                    Identity document:{" "}
                    <strong>
                      {humanize(item.documentType)}
                    </strong>
                  </p>
                )}

                {/* Bike details and photos */}
                {item.type === "bike_rc" && (
                  <div className="mt-4 border-t border-[#eee9df] pt-4">
                    <p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#9a9387]">
                      Bike submitted for verification
                    </p>

                    <p className="mt-1 text-sm font-bold text-[#343832]">
                      {item.bike
                        ? `${item.bike.brand || ""} ${item.bike.model || ""}`.trim()
                        : "Bike record unavailable"}
                    </p>

                    {bikeImages.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {bikeImages.map((src, index) => (
                          <a
                            key={`${item._id}-${index}`}
                            href={src}
                            target="_blank"
                            rel="noreferrer"
                            title="Open bike photo in a new tab"
                            className="block overflow-hidden border border-[#ded9cf]"
                          >
                            <img
                              src={src}
                              alt={`Bike photo ${index + 1}`}
                              className="h-20 w-28 object-cover transition hover:scale-105"
                              loading="lazy"
                            />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-[#89847a]">
                        No bike photos are attached to this record.
                      </p>
                    )}
                  </div>
                )}

                {/* Document and actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee9df] pt-4">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#9a9387]">
                      Uploaded document
                    </p>

                    <p className="mt-1 text-xs font-semibold text-[#4c514a]">
                      {String(
                        item.document?.format || "file"
                      ).toUpperCase()}{" "}
                      · {formatBytes(item.document?.bytes)}
                    </p>

                    <p className="mt-1 text-[10px] text-[#89847a]">
                      Submitted {formatDate(item.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={previewLoadingId === item._id}
                      onClick={() => openDocument(item)}
                      className="inline-flex items-center gap-2 border border-[#ded9cf] bg-white px-3 py-2.5 text-xs font-bold text-[#4c514a] transition hover:border-[#c6a16c] disabled:opacity-50"
                    >
                      {previewLoadingId === item._id ? (
                        <LoaderCircle
                          size={14}
                          className="animate-spin"
                        />
                      ) : item.document?.format === "pdf" ? (
                        <FileText size={14} />
                      ) : (
                        <Eye size={14} />
                      )}

                      View document
                    </button>

                    {isReviewable && (
                      <>
                        <button
                          type="button"
                          disabled={Boolean(busyId)}
                          onClick={() =>
                            performReview(item, "reject")
                          }
                          className="inline-flex items-center gap-2 border border-[#ebd0ca] bg-[#fff0ed] px-3 py-2.5 text-xs font-bold text-[#a23c31] disabled:opacity-50"
                        >
                          <X size={14} />
                          Reject
                        </button>

                        <button
                          type="button"
                          disabled={Boolean(busyId)}
                          onClick={() =>
                            performReview(item, "approve")
                          }
                          className="inline-flex items-center gap-2 border border-[#cbd9c9] bg-[#edf2eb] px-3 py-2.5 text-xs font-bold text-[#49634e] disabled:opacity-50"
                        >
                          <Check size={14} />

                          {busyId === item._id
                            ? "Processing…"
                            : "Approve"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Pagination */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#ded9cf] bg-white px-4 py-3">
        <p className="text-[10px] text-[#89847a]">
          Page {page}
          {totalPages ? ` of ${totalPages}` : ""}
          {total ? ` · ${total} submissions` : ""}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() =>
              setPage((current) =>
                Math.max(1, current - 1)
              )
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
                : items.length < 10)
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

      {/* Document preview modal */}
      {preview && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111713]/80 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Verification document preview"
        >
          <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden bg-[#f8f6f1] shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-[#ded9cf] bg-white px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#202522]">
                  {preview.applicant} ·{" "}
                  {humanize(preview.documentType)}
                </p>

                <p className="mt-1 text-[10px] text-[#89847a]">
                  Secure preview link expires in approximately 5 minutes.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={preview.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#ded9cf] px-3 py-2 text-[10px] font-bold text-[#4c514a]"
                >
                  Open separately
                  <ExternalLink size={12} />
                </a>

                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="grid h-9 w-9 place-items-center bg-[#202522] text-white"
                  aria-label="Close preview"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto p-3 sm:p-5">
              {preview.format?.toLowerCase() === "pdf" ? (
                <iframe
                  title="Submitted verification PDF"
                  src={preview.url}
                  className="h-[72vh] w-full border border-[#ded9cf] bg-white"
                />
              ) : (
                <img
                  src={preview.url}
                  alt="Submitted verification document"
                  className="mx-auto max-h-[76vh] max-w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
