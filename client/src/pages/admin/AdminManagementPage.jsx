
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Ban,
  RotateCcw,
  ShieldCheck,
  Bike,
  Users,
  CalendarDays,
  Flag,
  Scale,
  ScrollText
} from "lucide-react";

import {
  getAdminUsers,
  getAdminOwners,
  updateAdminUserStatus,
  deactivateAdminUser,
  getAdminBikes,
  approveAdminBike,
  rejectAdminBike,
  suspendAdminBike,
  getAdminVerifications,
  reviewAdminVerification,
  getAdminRentals,
  getAdminReports,
  updateAdminReport,
  getAdminDisputes,
  resolveAdminDispute,
  getAdminAuditLogs,
  getAdminApiError
} from "../../services/adminApi";

const CONFIG = {
  users: {
    title: "User management",
    description: "Search campus users and manage account access.",
    icon: Users
  },
  owners: {
    title: "Owner directory",
    description: "Review registered owners and their account status.",
    icon: Users
  },
  bikes: {
    title: "Bike approvals",
    description: "Review bike listings and moderate their availability.",
    icon: Bike
  },
  verifications: {
    title: "Verification queue",
    description: "Review student, owner and bike document submissions.",
    icon: ShieldCheck
  },
  rentals: {
    title: "All rentals",
    description: "Monitor rental requests, active rides and completed bookings.",
    icon: CalendarDays
  },
  reports: {
    title: "Platform reports",
    description: "Review reports submitted by campus users.",
    icon: Flag
  },
  disputes: {
    title: "Rental disputes",
    description: "Review and resolve reported rental issues.",
    icon: Scale
  },
  "audit-logs": {
    title: "Admin audit trail",
    description: "Track administrative actions performed on the platform.",
    icon: ScrollText
  }
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
      })
    : "—";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const label = (value) =>
  String(value || "—")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const idOf = (item) => item?._id || item?.id;

function Status({ value }) {
  const status = String(value || "unknown").toLowerCase();

  const color = [
    "verified",
    "approved",
    "active",
    "completed",
    "resolved",
    "paid"
  ].includes(status)
    ? "bg-[#edf2eb] text-[#49634e]"
    : [
        "pending",
        "pending_approval",
        "requested",
        "under_review",
        "open",
        "partially_paid"
      ].includes(status)
      ? "bg-[#fff3dc] text-[#946016]"
      : [
          "rejected",
          "suspended",
          "deactivated",
          "disputed",
          "dismissed",
          "cancelled_by_renter",
          "cancelled_by_owner"
        ].includes(status)
        ? "bg-[#fff0ed] text-[#a23c31]"
        : "bg-[#f0eeea] text-[#6d6961]";

  return (
    <span
      className={`inline-flex whitespace-nowrap px-2.5 py-1 text-[10px] font-bold ${color}`}
    >
      {label(value)}
    </span>
  );
}

function Empty({
  children = "No records found for this filter."
}) {
  return (
    <div className="px-5 py-14 text-center text-sm text-[#89847a]">
      {children}
    </div>
  );
}

function Cell({ title, children }) {
  return (
    <td className="px-4 py-4 align-top">
      <p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#9a9387] sm:hidden">
        {title}
      </p>

      <div className="mt-1 text-xs leading-5 text-[#4c514a] sm:mt-0">
        {children ?? "—"}
      </div>
    </td>
  );
}

export default function AdminManagementPage({ section }) {
  const config = CONFIG[section] || CONFIG.users;

  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);

  const [page, setPage] = useState(
    Number(searchParams.get("page") || 1)
  );

  const [status, setStatus] = useState(
    searchParams.get("status") || ""
  );

  const [type, setType] = useState(
    searchParams.get("type") || ""
  );

  const [query, setQuery] = useState(
    searchParams.get("q") || ""
  );

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");

    const params = {
      page,
      limit: 12
    };

    if (status) params.status = status;
    if (type) params.type = type;
    if (query.trim()) params.q = query.trim();

    try {
      let result;

      if (section === "users") {
        result = await getAdminUsers(params);
      } else if (section === "owners") {
        result = await getAdminOwners(params);
      } else if (section === "bikes") {
        result = await getAdminBikes(params);
      } else if (section === "verifications") {
        result = await getAdminVerifications(params);
      } else if (section === "rentals") {
        result = await getAdminRentals(params);
      } else if (section === "reports") {
        result = await getAdminReports(params);
      } else if (section === "disputes") {
        result = await getAdminDisputes(params);
      } else {
        result = await getAdminAuditLogs(params);
      }

      setItems(result.items || []);
      setMeta(result.meta || null);
    } catch (err) {
      setError(getAdminApiError(err));
    } finally {
      setLoading(false);
    }
  }, [
    section,
    page,
    status,
    type,
    query
  ]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const params = {};

    if (page > 1) params.page = String(page);
    if (status) params.status = status;
    if (type) params.type = type;
    if (query.trim()) params.q = query.trim();

    setSearchParams(params, {
      replace: true
    });
  }, [
    page,
    status,
    type,
    query,
    setSearchParams
  ]);

  const totalPages = Number(
    meta?.totalPages || meta?.pages || 0
  );

  const totalItems = Number(
    meta?.total || meta?.totalItems || 0
  );

  const perform = async (
    item,
    action,
    payload = {}
  ) => {
    const id = idOf(item);

    if (!id) return;

    setBusyId(id);
    setError("");
    setNotice("");

    try {
      if (section === "users") {
        if (action === "deactivate") {
          await deactivateAdminUser(
            id,
            payload.reason
          );
        } else {
          await updateAdminUserStatus(
            id,
            action,
            payload.reason
          );
        }
      } else if (section === "bikes") {
        if (action === "approve") {
          await approveAdminBike(id);
        } else if (action === "reject") {
          await rejectAdminBike(
            id,
            payload.reason
          );
        } else {
          await suspendAdminBike(
            id,
            payload.reason
          );
        }
      } else if (section === "verifications") {
        await reviewAdminVerification(
          id,
          action,
          payload.reason
        );
      } else if (section === "reports") {
        await updateAdminReport(
          id,
          action,
          payload.notes
        );
      } else if (section === "disputes") {
        await resolveAdminDispute(
          id,
          payload.resolution
        );
      }

      setNotice("Action completed successfully.");

      await load();
    } catch (err) {
      setError(getAdminApiError(err));
    } finally {
      setBusyId("");
    }
  };

  const askText = (message, required = false) => {
    const value = window.prompt(message);

    if (value === null) return null;

    if (required && !value.trim()) {
      window.alert(
        "Please enter a reason before continuing."
      );

      return null;
    }

    return value.trim();
  };

  const actions = (item) => {
    const id = idOf(item);
    const busy = busyId === id;

    const button = (
      text,
      icon,
      fn,
      style = "neutral"
    ) => (
      <button
        key={text}
        disabled={busy}
        onClick={fn}
        className={`inline-flex items-center gap-1.5 border px-2.5 py-2 text-[10px] font-bold disabled:opacity-50 ${
          style === "green"
            ? "border-[#cbd9c9] bg-[#edf2eb] text-[#49634e]"
            : style === "red"
              ? "border-[#ebd0ca] bg-[#fff0ed] text-[#a23c31]"
              : "border-[#ded9cf] bg-white text-[#565b53] hover:bg-[#f8f6f1]"
        }`}
      >
        {icon}
        {text}
      </button>
    );

    if (section === "users") {
      return (
        <div className="flex flex-wrap gap-2">
          {item.accountStatus === "active"
            ? button(
                "Suspend",
                <Ban size={12} />,
                () => {
                  const reason = askText(
                    "Reason for suspending this user:",
                    true
                  );

                  if (reason) {
                    perform(item, "suspend", { reason });
                  }
                },
                "red"
              )
            : button(
                "Reactivate",
                <RotateCcw size={12} />,
                () => perform(item, "reactivate"),
                "green"
              )}

          {item.accountStatus !== "deactivated" &&
            button(
              "Deactivate",
              <X size={12} />,
              () => {
                const reason = askText(
                  "Reason for deactivating this user:",
                  true
                );

                if (reason) {
                  perform(item, "deactivate", { reason });
                }
              },
              "red"
            )}
        </div>
      );
    }

    // ==========================================
    // CORRECTED BIKE APPROVAL LOGIC
    // ==========================================

    if (section === "bikes") {
      const waitingForListingApproval =
        item.status === "pending_approval";

      const rcVerified =
        item.verificationStatus === "verified";

      return (
        <div className="flex flex-wrap items-center gap-2">

          {waitingForListingApproval && rcVerified && (
            <button
              disabled={busy}
              onClick={() => perform(item, "approve")}
              className="inline-flex items-center gap-1.5 border border-[#cbd9c9] bg-[#edf2eb] px-2.5 py-2 text-[10px] font-bold text-[#49634e] disabled:opacity-50"
            >
              <Check size={12} />

              {busy
                ? "Please wait..."
                : "Approve listing"}
            </button>
          )}

          {waitingForListingApproval && rcVerified && (
            <button
              disabled={busy}
              onClick={() => {
                const reason = askText(
                  "Reason for rejecting this bike listing:",
                  true
                );

                if (reason) {
                  perform(item, "reject", { reason });
                }
              }}
              className="inline-flex items-center gap-1.5 border border-[#ebd0ca] bg-[#fff0ed] px-2.5 py-2 text-[10px] font-bold text-[#a23c31] disabled:opacity-50"
            >
              <X size={12} />
              Reject
            </button>
          )}

          {waitingForListingApproval && !rcVerified && (
            <span className="text-[10px] font-semibold text-[#946016]">
              Awaiting RC verification
            </span>
          )}

          {![
            "suspended",
            "active_rental",
            "booked",
            "pending_approval",
            "rejected"
          ].includes(item.status) &&
            button(
              "Suspend",
              <Ban size={12} />,
              () => {
                const reason = askText(
                  "Reason for suspending this bike:",
                  true
                );

                if (reason) {
                  perform(item, "suspend", { reason });
                }
              },
              "red"
            )}

          {!waitingForListingApproval &&
            item.status !== "rejected" && (
              <span className="text-[10px] text-[#89847a]">
                No listing action required
              </span>
            )}
        </div>
      );
    }

    if (section === "verifications") {
      return (
        <div className="flex flex-wrap gap-2">
          {["pending", "under_review"].includes(item.status) && (
            <>
              {button(
                "Approve",
                <Check size={12} />,
                () => perform(item, "approve"),
                "green"
              )}

              {button(
                "Reject",
                <X size={12} />,
                () => {
                  const reason = askText(
                    "Reason for rejecting this verification:",
                    true
                  );

                  if (reason) {
                    perform(item, "reject", { reason });
                  }
                },
                "red"
              )}
            </>
          )}
        </div>
      );
    }

    if (section === "reports") {
      return (
        <div className="flex flex-wrap gap-2">
          {["open", "under_review"].includes(item.status) && (
            <>
              {button(
                "Resolve",
                <Check size={12} />,
                () => {
                  const notes = askText(
                    "Admin notes (optional):"
                  );

                  if (notes !== null) {
                    perform(item, "resolve", { notes });
                  }
                },
                "green"
              )}

              {button(
                "Dismiss",
                <X size={12} />,
                () => {
                  const notes = askText(
                    "Reason / admin notes (optional):"
                  );

                  if (notes !== null) {
                    perform(item, "dismiss", { notes });
                  }
                },
                "red"
              )}
            </>
          )}
        </div>
      );
    }

    if (section === "disputes") {
      return (
        <div className="flex flex-wrap gap-2">
          {["open", "under_review"].includes(item.status) &&
            button(
              "Resolve",
              <Check size={12} />,
              () => {
                const resolution = askText(
                  "Enter the resolution / admin decision:",
                  true
                );

                if (resolution) {
                  perform(item, "resolve", { resolution });
                }
              },
              "green"
            )}
        </div>
      );
    }

    return (
      <span className="text-[10px] text-[#9a9387]">
        Read only
      </span>
    );
  };

  const titleIcon = config.icon;
  const TitleIcon = titleIcon;

  const renderRows = () => {
    if (section === "users" || section === "owners") {
      return items.map((item) => (
        <tr
          key={idOf(item)}
          className="border-t border-[#eee9df]"
        >
          <Cell title="User">
            <strong className="text-[#202522]">
              {item.name}
            </strong>

            <p className="text-[10px] text-[#89847a]">
              {item.email}
            </p>
          </Cell>

          <Cell title="Role">
            {label(item.role)}
          </Cell>

          <Cell title="Account">
            <Status value={item.accountStatus} />
          </Cell>

          <Cell title="Student verification">
            <Status value={item.studentVerificationStatus} />
          </Cell>

          <Cell title="Owner verification">
            <Status value={item.ownerVerificationStatus} />
          </Cell>

          <Cell title="Joined">
            {formatDate(item.createdAt)}
          </Cell>

          <Cell title="Actions">
            {actions(item)}
          </Cell>
        </tr>
      ));
    }

    if (section === "bikes") {
      return items.map((item) => (
        <tr
          key={idOf(item)}
          className="border-t border-[#eee9df]"
        >
          <Cell title="Bike">
            <div className="flex items-center gap-3">
              {item.images?.[0]?.url && (
                <img
                  src={item.images[0].url}
                  alt=""
                  className="h-12 w-16 object-cover"
                />
              )}

              <div>
                <strong className="text-[#202522]">
                  {item.brand} {item.model}
                </strong>

                <p className="text-[10px] text-[#89847a]">
                  {item.modelYear} · {item.bikeType}
                </p>
              </div>
            </div>
          </Cell>

          <Cell title="Owner">
            {item.owner?.name}

            <p className="text-[10px]">
              {item.owner?.email}
            </p>
          </Cell>

          <Cell title="Rate">
            {money(item.pricePerDay)} / day
          </Cell>

          <Cell title="Listing status">
            <Status value={item.status} />
          </Cell>

          <Cell title="Verification">
            <Status value={item.verificationStatus} />
          </Cell>

          <Cell title="Submitted">
            {formatDate(item.createdAt)}
          </Cell>

          <Cell title="Actions">
            {actions(item)}
          </Cell>
        </tr>
      ));
    }

    if (section === "verifications") {
      return items.map((item) => (
        <tr
          key={idOf(item)}
          className="border-t border-[#eee9df]"
        >
          <Cell title="Applicant">
            <strong className="text-[#202522]">
              {item.applicantName ||
                item.user?.name ||
                "Applicant"}
            </strong>

            <p className="text-[10px] text-[#89847a]">
              {item.user?.email}
            </p>
          </Cell>

          <Cell title="Type">
            {label(item.type)}

            {item.documentType && (
              <p className="text-[10px]">
                {label(item.documentType)}
              </p>
            )}
          </Cell>

          <Cell title="Bike">
            {item.bike
              ? `${item.bike.brand || ""} ${item.bike.model || ""}`
              : "—"}
          </Cell>

          <Cell title="Document">
            {item.document?.format?.toUpperCase() || "—"}

            <p className="text-[10px]">
              {item.document?.bytes
                ? `${Math.round(item.document.bytes / 1024)} KB`
                : ""}
            </p>
          </Cell>

          <Cell title="Status">
            <Status value={item.status} />
          </Cell>

          <Cell title="Submitted">
            {formatDate(item.createdAt)}
          </Cell>

          <Cell title="Actions">
            {actions(item)}
          </Cell>
        </tr>
      ));
    }

    if (section === "rentals") {
      return items.map((item) => (
        <tr
          key={idOf(item)}
          className="border-t border-[#eee9df]"
        >
          <Cell title="Booking">
            <strong className="text-[#202522]">
              {item.bookingNumber ||
                String(idOf(item)).slice(-8)}
            </strong>

            <p className="text-[10px]">
              {item.bike?.brand} {item.bike?.model}
            </p>
          </Cell>

          <Cell title="Renter">
            {item.renter?.name}

            <p className="text-[10px]">
              {item.renter?.email}
            </p>
          </Cell>

          <Cell title="Owner">
            {item.owner?.name}

            <p className="text-[10px]">
              {item.owner?.email}
            </p>
          </Cell>

          <Cell title="Dates">
            {formatDate(item.startDate)}

            <p>to {formatDate(item.endDate)}</p>
          </Cell>

          <Cell title="Amount">
            {money(item.pricing?.totalAmount)}
          </Cell>

          <Cell title="Payment">
            <Status value={item.payment?.status} />

            <p className="text-[10px]">
              {money(item.payment?.rentalAmountReceived)} reported
            </p>
          </Cell>

          <Cell title="Status">
            <Status value={item.status} />
          </Cell>
        </tr>
      ));
    }

    if (section === "reports") {
      return items.map((item) => (
        <tr
          key={idOf(item)}
          className="border-t border-[#eee9df]"
        >
          <Cell title="Reported by">
            {item.reportedBy?.name}

            <p className="text-[10px]">
              {item.reportedBy?.email}
            </p>
          </Cell>

          <Cell title="Target">
            {label(item.targetType)}

            <p className="text-[10px]">
              {String(item.targetId || "").slice(-8)}
            </p>
          </Cell>

          <Cell title="Reason">
            <p className="max-w-xs whitespace-normal">
              {item.reason}
            </p>
          </Cell>

          <Cell title="Status">
            <Status value={item.status} />
          </Cell>

          <Cell title="Date">
            {formatDate(item.createdAt)}
          </Cell>

          <Cell title="Actions">
            {actions(item)}
          </Cell>
        </tr>
      ));
    }

    if (section === "disputes") {
      return items.map((item) => (
        <tr
          key={idOf(item)}
          className="border-t border-[#eee9df]"
        >
          <Cell title="Booking">
            {item.booking?.bookingNumber ||
              String(item.booking?._id || "").slice(-8)}
          </Cell>

          <Cell title="Raised by">
            {item.raisedBy?.name}

            <p className="text-[10px]">
              {item.raisedBy?.email}
            </p>
          </Cell>

          <Cell title="Against">
            {item.againstUser?.name}

            <p className="text-[10px]">
              {item.againstUser?.email}
            </p>
          </Cell>

          <Cell title="Issue">
            {label(item.type)}

            <p className="max-w-xs whitespace-normal">
              {item.description}
            </p>
          </Cell>

          <Cell title="Status">
            <Status value={item.status} />
          </Cell>

          <Cell title="Created">
            {formatDate(item.createdAt)}
          </Cell>

          <Cell title="Actions">
            {actions(item)}
          </Cell>
        </tr>
      ));
    }

    return items.map((item) => (
      <tr
        key={idOf(item)}
        className="border-t border-[#eee9df]"
      >
        <Cell title="Action">
          <strong className="text-[#202522]">
            {label(item.action)}
          </strong>

          <p className="text-[10px]">
            {label(item.entityType)} ·{" "}
            {String(item.entityId || "").slice(-8)}
          </p>
        </Cell>

        <Cell title="Admin">
          {item.actor?.name}

          <p className="text-[10px]">
            {item.actor?.email}
          </p>
        </Cell>

        <Cell title="Details">
          <p className="max-w-sm whitespace-normal">
            {JSON.stringify(item.metadata || {})}
          </p>
        </Cell>

        <Cell title="Timestamp">
          {formatDate(item.createdAt)}
        </Cell>

        <Cell title="IP address">
          {item.ipAddress || "—"}
        </Cell>
      </tr>
    ));
  };

  const columns = useMemo(
    () => ({
      users: [
        "User",
        "Role",
        "Account",
        "Student",
        "Owner",
        "Joined",
        "Actions"
      ],
      owners: [
        "Owner",
        "Role",
        "Account",
        "Student",
        "Owner verification",
        "Joined",
        "Actions"
      ],
      bikes: [
        "Bike",
        "Owner",
        "Rate",
        "Listing",
        "Verification",
        "Submitted",
        "Actions"
      ],
      verifications: [
        "Applicant",
        "Type",
        "Bike",
        "Document info",
        "Status",
        "Submitted",
        "Actions"
      ],
      rentals: [
        "Booking",
        "Renter",
        "Owner",
        "Rental dates",
        "Amount",
        "Payment",
        "Status"
      ],
      reports: [
        "Reported by",
        "Target",
        "Reason",
        "Status",
        "Date",
        "Actions"
      ],
      disputes: [
        "Booking",
        "Raised by",
        "Against",
        "Issue",
        "Status",
        "Created",
        "Actions"
      ],
      "audit-logs": [
        "Action / entity",
        "Admin",
        "Metadata",
        "Timestamp",
        "IP address"
      ]
    })[section] || [],
    [section]
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#94724a]">
            Platform operations
          </p>

          <h2 className="mt-2 flex items-center gap-3 font-display text-3xl font-bold tracking-tight text-[#202522]">
            <TitleIcon size={25} />
            {config.title}
          </h2>

          <p className="mt-2 text-sm text-[#77736c]">
            {config.description}
          </p>
        </div>

        <button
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

      {notice && (
        <p className="mt-5 border border-[#cbd9c9] bg-[#edf2eb] p-3 text-xs font-semibold text-[#49634e]">
          {notice}
        </p>
      )}

      {error && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#e7c3bd] bg-[#fff4f1] p-4 text-sm text-[#a23c31]">
          <span>{error}</span>

          <button
            onClick={load}
            className="font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="mt-7 flex flex-col gap-3 border border-[#ded9cf] bg-white p-4 md:flex-row md:items-center">
        {section === "users" && (
          <label className="relative min-w-0 flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999184]"
            />

            <input
              value={query}
              onChange={(e) => {
                setPage(1);
                setQuery(e.target.value);
              }}
              placeholder="Search (where supported by this endpoint)..."
              className="h-11 w-full border border-[#e4dfd5] bg-[#faf9f6] pl-9 pr-3 text-xs outline-none focus:border-[#c6a16c]"
            />
          </label>
        )}

        {section !== "owners" &&
          section !== "audit-logs" && (
            <select
              value={status}
              onChange={(e) => {
                setPage(1);
                setStatus(e.target.value);
              }}
              className="h-11 border border-[#e4dfd5] bg-[#faf9f6] px-3 text-xs text-[#4c514a]"
            >
              <option value="">All statuses</option>

              {(
                section === "users"
                  ? ["active", "suspended", "deactivated"]
                  : section === "bikes"
                    ? [
                        "pending_approval",
                        "available",
                        "booked",
                        "active_rental",
                        "rejected",
                        "suspended",
                        "maintenance",
                        "unavailable"
                      ]
                    : section === "verifications"
                      ? [
                          "pending",
                          "under_review",
                          "verified",
                          "rejected"
                        ]
                      : section === "rentals"
                        ? [
                            "requested",
                            "accepted",
                            "handover",
                            "active",
                            "return_requested",
                            "completed",
                            "rejected",
                            "disputed",
                            "cancelled_by_renter",
                            "cancelled_by_owner",
                            "cancelled_by_admin"
                          ]
                        : section === "reports"
                          ? [
                              "open",
                              "under_review",
                              "resolved",
                              "dismissed"
                            ]
                          : section === "disputes"
                            ? [
                                "open",
                                "under_review",
                                "resolved",
                                "rejected",
                                "closed"
                              ]
                            : []
              ).map((value) => (
                <option key={value} value={value}>
                  {label(value)}
                </option>
              ))}
            </select>
          )}

        {section === "verifications" && (
          <select
            value={type}
            onChange={(e) => {
              setPage(1);
              setType(e.target.value);
            }}
            className="h-11 border border-[#e4dfd5] bg-[#faf9f6] px-3 text-xs text-[#4c514a]"
          >
            <option value="">All types</option>

            {[
              "student_id",
              "aadhaar",
              "government_id",
              "driving_license",
              "bike_rc",
              "owner"
            ].map((v) => (
              <option key={v} value={v}>
                {label(v)}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="mt-4 border border-[#ded9cf] bg-white">
        <div className="flex items-center justify-between border-b border-[#eee9df] px-4 py-3">
          <p className="text-xs font-bold text-[#343832]">
            {loading
              ? "Loading records…"
              : `${items.length} records on this page`}
          </p>

          <p className="text-[10px] text-[#89847a]">
            {totalItems
              ? `${totalItems.toLocaleString("en-IN")} total records`
              : ""}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left">
            <thead className="bg-[#faf8f4]">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column}
                    className="px-4 py-3 text-[9px] font-bold uppercase tracking-[.13em] text-[#89847a]"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columns.length}>
                    <Empty>Loading records…</Empty>
                  </td>
                </tr>
              ) : items.length ? (
                renderRows()
              ) : (
                <tr>
                  <td colSpan={columns.length}>
                    <Empty />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eee9df] px-4 py-3">
          <p className="text-[10px] text-[#89847a]">
            Page {page}
            {totalPages ? ` of ${totalPages}` : ""}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() =>
                setPage((p) => Math.max(1, p - 1))
              }
              className="inline-flex items-center gap-1 border border-[#ded9cf] px-3 py-2 text-xs font-bold disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <button
              disabled={
                loading ||
                (totalPages
                  ? page >= totalPages
                  : items.length < 12)
              }
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 border border-[#ded9cf] px-3 py-2 text-xs font-bold disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {section === "verifications" && (
        <p className="mt-4 text-[11px] leading-5 text-[#89847a]">
          Privacy note: the current admin verification API returns
          document format and size, but not a secure document-view
          URL. This screen therefore does not expose private
          document storage URLs.
        </p>
      )}
    </div>
  );
}
