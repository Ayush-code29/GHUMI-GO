import { useCallback, useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  acceptBooking,
  cancelBooking,
  completeBooking,
  confirmInspection,
  createInspection,
  getBooking,
  getBookingError,
  getInspections,
  recordBookingPayment,
  rejectBooking,
  requestBookingReturn,
  startBooking,
} from "../../services/bookingApi";

const money = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatTitle = (value = "") => {
  return value.replaceAll("_", " ");
};

const fuelLevels = [
  "empty",
  "quarter",
  "half",
  "three_quarters",
  "full",
];

function ActionButton({
  children,
  onClick,
  disabled = false,
  secondary = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
        secondary
          ? "border border-[#d8d2c8] bg-white text-[#343832] hover:border-[#b9a58a]"
          : "bg-[#202522] text-white hover:bg-[#343c35]"
      }`}
    >
      {children}
    </button>
  );
}

function FormField({
  label,
  children,
  className = "",
}) {
  return (
    <label
      className={`block text-xs font-bold text-[#343832] ${className}`}
    >
      {label}
      {children}
    </label>
  );
}

export default function BookingDetailPage() {
  const { bookingId } = useParams();

  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [inspections, setInspections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [inspectionType, setInspectionType] =
    useState("handover");

  const [inspectionForm, setInspectionForm] = useState({
    odometerReading: "",
    fuelLevel: "half",
    body: "Good",
    scratches: "",
    lights: true,
    brakes: true,
    mirrors: true,
    tyres: true,
    otherDamage: "",
    notes: "",
  });

  const [paymentForm, setPaymentForm] = useState({
    method: "upi",
    rentalAmountReceived: "",
    depositReceived: "",
    depositReturned: "",
    reference: "",
    note: "",
  });

  const isOwner =
    booking &&
    String(booking.owner?._id || booking.owner) ===
      String(user?._id || user?.id);

  const isRenter =
    booking &&
    String(booking.renter?._id || booking.renter) ===
      String(user?._id || user?.id);

  const pricing =
    booking?.agreedPricing?.totalAmount != null
      ? booking.agreedPricing
      : booking?.pricing;

  const handover = inspections.find(
    (item) => item.type === "handover"
  );

  const returnInspection = inspections.find(
    (item) => item.type === "return"
  );

  const activeInspection =
    inspectionType === "handover"
      ? handover
      : returnInspection;

  const rentalDue = Math.max(
    0,
    Number(pricing?.rentalAmount || 0) -
      Number(booking?.payment?.rentalAmountReceived || 0)
  );

  const depositDue = Math.max(
    0,
    Number(pricing?.securityDeposit || 0) -
      Number(booking?.payment?.depositReceived || 0)
  );

  const depositReturnable = Math.max(
    0,
    Number(booking?.payment?.depositReceived || 0) -
      Number(booking?.payment?.depositReturned || 0)
  );

  // Fetch booking and inspection information
  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [bookingResult, inspectionResult] =
        await Promise.all([
          getBooking(bookingId),
          getInspections(bookingId),
        ]);

      setBooking(bookingResult);

      setInspections(
        Array.isArray(inspectionResult)
          ? inspectionResult
          : inspectionResult?.items || []
      );
    } catch (err) {
      setError(getBookingError(err));
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    load();
  }, [load]);

  // Common action handler
  const runAction = async (action, successMessage) => {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await action();

      setNotice(successMessage);

      await load();
    } catch (err) {
      setError(getBookingError(err));
    } finally {
      setBusy(false);
    }
  };

  // Inspection form
  const handleInspectionSubmit = async (event) => {
    event.preventDefault();

    if (
      inspectionForm.odometerReading === "" ||
      Number(inspectionForm.odometerReading) < 0
    ) {
      setError("Enter a valid odometer reading.");
      return;
    }

    const payload = {
      odometerReading: Number(
        inspectionForm.odometerReading
      ),

      fuelLevel: inspectionForm.fuelLevel,

      condition: {
        body: inspectionForm.body,
        scratches: inspectionForm.scratches,
        lights: inspectionForm.lights,
        brakes: inspectionForm.brakes,
        mirrors: inspectionForm.mirrors,
        tyres: inspectionForm.tyres,
        otherDamage: inspectionForm.otherDamage,
      },

      notes: inspectionForm.notes,
    };

    await runAction(
      () =>
        createInspection(
          bookingId,
          inspectionType,
          payload
        ),
      `${formatTitle(
        inspectionType
      )} inspection saved. Both parties must confirm it.`
    );
  };

  // Payment form
  const handlePaymentSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      method: paymentForm.method,

      rentalAmountReceived: Number(
        paymentForm.rentalAmountReceived || 0
      ),

      depositReceived: Number(
        paymentForm.depositReceived || 0
      ),

      depositReturned: Number(
        paymentForm.depositReturned || 0
      ),

      reference: paymentForm.reference.trim(),
      note: paymentForm.note.trim(),
    };

    if (
      payload.rentalAmountReceived < 0 ||
      payload.depositReceived < 0 ||
      payload.depositReturned < 0
    ) {
      setError("Payment amounts cannot be negative.");
      return;
    }

    await runAction(
      () => recordBookingPayment(bookingId, payload),
      "Offline payment record updated."
    );

    setPaymentForm((current) => ({
      ...current,
      rentalAmountReceived: "",
      depositReceived: "",
      depositReturned: "",
    }));
  };

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-[#f4f0e8]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d6d0c5] border-t-[#f29f32]" />
      </div>
    );
  }

  if (!booking) {
    return (
      <main className="min-h-[65vh] bg-[#f4f0e8] px-5 pt-32 text-center">
        <h1 className="text-2xl font-bold text-[#202522]">
          Rental not found
        </h1>

        <p className="mt-3 text-sm text-[#77736c]">
          {error || "This rental could not be found."}
        </p>

        <Link
          to="/my-bookings"
          className="mt-5 inline-block underline"
        >
          Back to rentals
        </Link>
      </main>
    );
  }

  const bike = booking.bike || {};

  const other = isOwner
    ? booking.renter
    : booking.owner;

  const canCreateHandover =
    booking.status === "accepted" && !handover;

  const canCreateReturn =
    ["active", "return_requested"].includes(
      booking.status
    ) && !returnInspection;

  const myConfirmed = (inspection) => {
    return isOwner
      ? Boolean(inspection?.ownerConfirmedAt)
      : Boolean(inspection?.renterConfirmedAt);
  };

  const isTerminal = [
    "rejected",
    "cancelled_by_renter",
    "cancelled_by_owner",
    "cancelled_by_admin",
  ].includes(booking.status);

  return (
    <main className="min-h-screen bg-[#f4f0e8] px-5 pb-20 pt-28 sm:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Back link */}
        <Link
          to={isOwner ? "/owner/bookings" : "/my-bookings"}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#55534e]"
        >
          <ArrowLeft size={16} />
          Back to rentals
        </Link>

        {/* Header */}
        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#94724a]">
              Rental details · {booking.bookingNumber}
            </p>

            <h1 className="mt-2 font-display text-3xl font-bold text-[#202522]">
              {bike.brand} {bike.model}
            </h1>

            <p className="mt-2 text-sm capitalize text-[#77736c]">
              Status:{" "}
              <strong className="text-[#202522]">
                {formatTitle(booking.status)}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 border border-[#d8d2c8] bg-white px-4 py-3 text-xs font-bold"
          >
            <RefreshCw size={14} />
            Refresh
          </button>

        </div>

        {/* Alerts */}
        {error && (
          <p
            role="alert"
            className="mt-6 border border-[#e7c3bd] bg-[#fff4f1] p-4 text-sm text-[#a23c31]"
          >
            {error}
          </p>
        )}

        {notice && (
          <p className="mt-6 border border-[#c9ddca] bg-[#f0f7ef] p-4 text-sm text-[#287a50]">
            {notice}
          </p>
        )}

        {/* Rental summary and pricing */}
        <section className="mt-7 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">

          <div className="border border-[#ded9cf] bg-white p-6">
            <h2 className="text-sm font-extrabold text-[#202522]">
              Rental summary
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-5 text-sm">

              <div>
                <p className="text-xs text-[#89847b]">
                  Pickup
                </p>

                <p className="mt-1 font-semibold text-[#202522]">
                  {formatDate(booking.startDate)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#89847b]">
                  Return
                </p>

                <p className="mt-1 font-semibold text-[#202522]">
                  {formatDate(booking.endDate)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#89847b]">
                  Pickup location
                </p>

                <p className="mt-1 font-semibold text-[#202522]">
                  {booking.pickupLocation}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#89847b]">
                  {isOwner ? "Renter" : "Owner"}
                </p>

                <p className="mt-1 font-semibold text-[#202522]">
                  {other?.name || "Campus member"}
                </p>

                <p className="text-xs text-[#77736c]">
                  {other?.email || ""}
                </p>
              </div>

            </div>

            {booking.notes && (
              <p className="mt-5 border-t border-[#eee9df] pt-4 text-sm leading-6 text-[#77736c]">
                Note: {booking.notes}
              </p>
            )}
          </div>

          <div className="border border-[#ded9cf] bg-white p-6">
            <h2 className="text-sm font-extrabold text-[#202522]">
              Agreed pricing
            </h2>

            <div className="mt-5 space-y-3 text-sm">

              <div className="flex justify-between text-[#77736c]">
                <span>Per day</span>

                <strong className="text-[#202522]">
                  {money(pricing?.pricePerDay)}
                </strong>
              </div>

              <div className="flex justify-between text-[#77736c]">
                <span>
                  Rental (
                  {pricing?.numberOfDays ||
                    booking.pricing?.numberOfDays}{" "}
                  days)
                </span>

                <strong className="text-[#202522]">
                  {money(pricing?.rentalAmount)}
                </strong>
              </div>

              <div className="flex justify-between text-[#77736c]">
                <span>Security deposit</span>

                <strong className="text-[#202522]">
                  {money(pricing?.securityDeposit)}
                </strong>
              </div>

              <div className="flex justify-between border-t border-[#eee9df] pt-3 text-base">
                <strong className="text-[#202522]">
                  Total
                </strong>

                <strong className="text-[#202522]">
                  {money(pricing?.totalAmount)}
                </strong>
              </div>

            </div>

            <p className="mt-4 text-[11px] leading-5 text-[#89847b]">
              Payment is settled directly between renter and owner.
              Ghumi-Go records the amount; it does not verify external
              UPI or cash transfers.
            </p>
          </div>

        </section>

        {/* Rental actions */}
        <section className="mt-6 border border-[#ded9cf] bg-white p-6">

          <div className="flex items-center gap-2">
            <ClipboardCheck
              size={18}
              className="text-[#657568]"
            />

            <h2 className="text-sm font-extrabold text-[#202522]">
              Rental actions
            </h2>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">

            {/* Owner accepts or rejects */}
            {isOwner && booking.status === "requested" && (
              <>
                <ActionButton
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () => acceptBooking(bookingId),
                      "Rental request accepted."
                    )
                  }
                >
                  Accept request
                </ActionButton>

                <ActionButton
                  secondary
                  disabled={busy}
                  onClick={() => {
                    const reason = window.prompt(
                      "Reason for rejecting this request?"
                    );

                    if (
                      reason &&
                      reason.trim().length >= 3
                    ) {
                      runAction(
                        () =>
                          rejectBooking(
                            bookingId,
                            reason.trim()
                          ),
                        "Request rejected."
                      );
                    }
                  }}
                >
                  Reject request
                </ActionButton>
              </>
            )}

            {/* Renter cancels pending request */}
            {isRenter && booking.status === "requested" && (
              <ActionButton
                secondary
                disabled={busy}
                onClick={() =>
                  runAction(
                    () =>
                      cancelBooking(
                        bookingId,
                        "Cancelled by renter"
                      ),
                    "Rental request cancelled."
                  )
                }
              >
                Cancel request
              </ActionButton>
            )}

            {/* Accepted booking */}
            {booking.status === "accepted" && (
              <>
                <ActionButton
                  secondary
                  disabled={busy}
                  onClick={() =>
                    setInspectionType("handover")
                  }
                >
                  Handover inspection
                </ActionButton>

                {isOwner && (
                  <ActionButton
                    disabled={
                      busy ||
                      handover?.status !== "confirmed"
                    }
                    onClick={() =>
                      runAction(
                        () => startBooking(bookingId),
                        "Rental started."
                      )
                    }
                  >
                    Start rental
                  </ActionButton>
                )}

                <ActionButton
                  secondary
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () =>
                        cancelBooking(
                          bookingId,
                          isOwner
                            ? "Cancelled by owner"
                            : "Cancelled by renter"
                        ),
                      "Rental cancelled."
                    )
                  }
                >
                  Cancel rental
                </ActionButton>
              </>
            )}

            {/* Renter requests return */}
            {booking.status === "active" && isRenter && (
              <ActionButton
                disabled={busy}
                onClick={() =>
                  runAction(
                    () => requestBookingReturn(bookingId),
                    "Return request sent to owner."
                  )
                }
              >
                Request bike return
              </ActionButton>
            )}

            {/* Return inspection and completion */}
            {booking.status === "return_requested" && (
              <>
                <ActionButton
                  secondary
                  disabled={busy}
                  onClick={() =>
                    setInspectionType("return")
                  }
                >
                  Return inspection
                </ActionButton>

                {isOwner && (
                  <ActionButton
                    disabled={
                      busy ||
                      returnInspection?.status !== "confirmed"
                    }
                    onClick={() =>
                      runAction(
                        () => completeBooking(bookingId),
                        "Rental completed."
                      )
                    }
                  >
                    Complete rental
                  </ActionButton>
                )}
              </>
            )}

            {booking.status === "completed" && (
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#287a50]">
                <CheckCircle2 size={17} />
                Rental completed
              </span>
            )}

            {isTerminal && (
              <span className="text-sm font-semibold capitalize text-[#77736c]">
                This rental is closed.
              </span>
            )}

          </div>

          {booking.status === "accepted" && (
            <p className="mt-4 text-xs leading-5 text-[#89847b]">
              Before starting the rental, both renter and owner must
              submit/confirm the handover inspection.
            </p>
          )}

          {booking.status === "return_requested" && (
            <p className="mt-4 text-xs leading-5 text-[#89847b]">
              Owner can complete the rental after both parties confirm
              the return inspection and no open dispute exists.
            </p>
          )}

        </section>

        {/* Inspections */}
        {(canCreateHandover ||
          canCreateReturn ||
          activeInspection) && (
          <section className="mt-6 border border-[#ded9cf] bg-white p-6">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <h2 className="text-sm font-extrabold text-[#202522]">
                  Vehicle inspection
                </h2>

                <p className="mt-1 text-xs text-[#77736c]">
                  Both parties must confirm the same inspection.
                </p>
              </div>

              <div className="flex gap-2">

                {canCreateHandover && (
                  <button
                    type="button"
                    onClick={() =>
                      setInspectionType("handover")
                    }
                    className="border border-[#d8d2c8] px-3 py-2 text-xs font-bold"
                  >
                    Handover
                  </button>
                )}

                {canCreateReturn && (
                  <button
                    type="button"
                    onClick={() =>
                      setInspectionType("return")
                    }
                    className="border border-[#d8d2c8] px-3 py-2 text-xs font-bold"
                  >
                    Return
                  </button>
                )}

              </div>

            </div>

            {/* Existing inspections */}
            {[handover, returnInspection]
              .filter(Boolean)
              .map((item) => (
                <div
                  key={item._id}
                  className="mt-4 border border-[#e7e1d7] p-4"
                >

                  <div className="flex flex-wrap justify-between gap-2">

                    <strong className="text-sm capitalize text-[#202522]">
                      {item.type} · {item.odometerReading} km ·{" "}
                      {formatTitle(item.fuelLevel)}
                    </strong>

                    <span className="text-xs capitalize text-[#77736c]">
                      {formatTitle(item.status)}
                    </span>

                  </div>

                  <p className="mt-2 text-xs text-[#77736c]">
                    Renter:{" "}
                    {item.renterConfirmedAt
                      ? "Confirmed"
                      : "Pending"}
                    {" · "}
                    Owner:{" "}
                    {item.ownerConfirmedAt
                      ? "Confirmed"
                      : "Pending"}
                  </p>

                  {item.condition && (
                    <div className="mt-3 space-y-1 text-xs text-[#77736c]">
                      {item.condition.body && (
                        <p>
                          Condition: {item.condition.body}
                        </p>
                      )}

                      {item.condition.scratches && (
                        <p>
                          Scratches: {item.condition.scratches}
                        </p>
                      )}

                      {item.condition.otherDamage && (
                        <p>
                          Other damage: {item.condition.otherDamage}
                        </p>
                      )}
                    </div>
                  )}

                  {item.notes && (
                    <p className="mt-2 text-xs text-[#77736c]">
                      Notes: {item.notes}
                    </p>
                  )}

                  {item.status !== "confirmed" &&
                    !myConfirmed(item) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            () =>
                              confirmInspection(
                                bookingId,
                                item._id
                              ),
                            "Inspection confirmation saved."
                          )
                        }
                        className="mt-3 bg-[#202522] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                      >
                        Confirm this inspection
                      </button>
                    )}

                  {myConfirmed(item) &&
                    item.status !== "confirmed" && (
                      <p className="mt-3 text-xs font-semibold text-[#946016]">
                        You confirmed this inspection. Waiting for
                        the other party.
                      </p>
                    )}

                </div>
              ))}

            {/* Create inspection form */}
            {(canCreateHandover || canCreateReturn) && (
              <form
                onSubmit={handleInspectionSubmit}
                className="mt-5 border-t border-[#eee9df] pt-5"
              >

                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#94724a]">
                  Create {inspectionType} inspection
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">

                  <FormField label="Odometer reading (km)">
                    <input
                      required
                      type="number"
                      min="0"
                      value={inspectionForm.odometerReading}
                      onChange={(event) =>
                        setInspectionForm((current) => ({
                          ...current,
                          odometerReading: event.target.value,
                        }))
                      }
                      className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                    />
                  </FormField>

                  <FormField label="Fuel level">
                    <select
                      value={inspectionForm.fuelLevel}
                      onChange={(event) =>
                        setInspectionForm((current) => ({
                          ...current,
                          fuelLevel: event.target.value,
                        }))
                      }
                      className="mt-2 w-full border border-[#d8d2c8] bg-white px-3 py-3 text-sm font-normal"
                    >
                      {fuelLevels.map((level) => (
                        <option key={level} value={level}>
                          {formatTitle(level)}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField
                    label="Overall condition"
                    className="sm:col-span-2"
                  >
                    <input
                      value={inspectionForm.body}
                      onChange={(event) =>
                        setInspectionForm((current) => ({
                          ...current,
                          body: event.target.value,
                        }))
                      }
                      className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                    />
                  </FormField>

                  <FormField
                    label="Scratches / existing damage"
                    className="sm:col-span-2"
                  >
                    <textarea
                      rows={2}
                      value={inspectionForm.scratches}
                      onChange={(event) =>
                        setInspectionForm((current) => ({
                          ...current,
                          scratches: event.target.value,
                        }))
                      }
                      className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                    />
                  </FormField>

                  <FormField
                    label="Other damage"
                    className="sm:col-span-2"
                  >
                    <textarea
                      rows={2}
                      value={inspectionForm.otherDamage}
                      onChange={(event) =>
                        setInspectionForm((current) => ({
                          ...current,
                          otherDamage: event.target.value,
                        }))
                      }
                      className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                    />
                  </FormField>

                  <FormField
                    label="Inspection notes"
                    className="sm:col-span-2"
                  >
                    <textarea
                      rows={2}
                      value={inspectionForm.notes}
                      onChange={(event) =>
                        setInspectionForm((current) => ({
                          ...current,
                          notes: event.target.value,
                        }))
                      }
                      className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                    />
                  </FormField>

                </div>

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#55534e]">

                  {["lights", "brakes", "mirrors", "tyres"].map(
                    (key) => (
                      <label
                        key={key}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          checked={inspectionForm[key]}
                          onChange={(event) =>
                            setInspectionForm((current) => ({
                              ...current,
                              [key]: event.target.checked,
                            }))
                          }
                        />

                        {formatTitle(key)} working
                      </label>
                    )
                  )}

                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-5 bg-[#f29f32] px-5 py-3 text-xs font-extrabold text-[#202522] disabled:opacity-50"
                >
                  {busy ? "Saving..." : "Save inspection"}
                </button>

              </form>
            )}

          </section>
        )}

        {/* Owner payment section */}
        {isOwner && !isTerminal && (
          <section className="mt-6 border border-[#ded9cf] bg-white p-6">

            <div className="flex items-center gap-2">
              <CreditCard
                size={18}
                className="text-[#657568]"
              />

              <h2 className="text-sm font-extrabold text-[#202522]">
                Record offline payment
              </h2>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">

              <div className="bg-[#f7f5f0] p-3">
                <p className="text-[11px] text-[#77736c]">
                  Rental outstanding
                </p>

                <strong className="mt-1 block text-lg text-[#202522]">
                  {money(rentalDue)}
                </strong>
              </div>

              <div className="bg-[#f7f5f0] p-3">
                <p className="text-[11px] text-[#77736c]">
                  Deposit outstanding
                </p>

                <strong className="mt-1 block text-lg text-[#202522]">
                  {money(depositDue)}
                </strong>
              </div>

              <div className="bg-[#f7f5f0] p-3">
                <p className="text-[11px] text-[#77736c]">
                  Deposit refundable
                </p>

                <strong className="mt-1 block text-lg text-[#202522]">
                  {money(depositReturnable)}
                </strong>
              </div>

            </div>

            <form
              onSubmit={handlePaymentSubmit}
              className="mt-5 grid gap-4 sm:grid-cols-2"
            >

              <FormField label="Payment method">
                <select
                  value={paymentForm.method}
                  onChange={(event) =>
                    setPaymentForm((current) => ({
                      ...current,
                      method: event.target.value,
                    }))
                  }
                  className="mt-2 w-full border border-[#d8d2c8] bg-white px-3 py-3 text-sm font-normal"
                >
                  <option value="upi">UPI</option>
                  <option value="cash">Cash</option>
                  <option value="other">Other</option>
                </select>
              </FormField>

              <FormField label="Rental amount received">
                <input
                  type="number"
                  min="0"
                  max={rentalDue}
                  step="0.01"
                  value={paymentForm.rentalAmountReceived}
                  onChange={(event) =>
                    setPaymentForm((current) => ({
                      ...current,
                      rentalAmountReceived: event.target.value,
                    }))
                  }
                  className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                />
              </FormField>

              <FormField label="Deposit received">
                <input
                  type="number"
                  min="0"
                  max={depositDue}
                  step="0.01"
                  value={paymentForm.depositReceived}
                  onChange={(event) =>
                    setPaymentForm((current) => ({
                      ...current,
                      depositReceived: event.target.value,
                    }))
                  }
                  className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                />
              </FormField>

              <FormField label="Deposit returned">
                <input
                  type="number"
                  min="0"
                  max={depositReturnable}
                  step="0.01"
                  value={paymentForm.depositReturned}
                  onChange={(event) =>
                    setPaymentForm((current) => ({
                      ...current,
                      depositReturned: event.target.value,
                    }))
                  }
                  className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                />
              </FormField>

              <FormField label="UPI / reference ID (optional)">
                <input
                  maxLength={120}
                  value={paymentForm.reference}
                  onChange={(event) =>
                    setPaymentForm((current) => ({
                      ...current,
                      reference: event.target.value,
                    }))
                  }
                  className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                />
              </FormField>

              <FormField label="Note (optional)">
                <input
                  maxLength={500}
                  value={paymentForm.note}
                  onChange={(event) =>
                    setPaymentForm((current) => ({
                      ...current,
                      note: event.target.value,
                    }))
                  }
                  className="mt-2 w-full border border-[#d8d2c8] px-3 py-3 text-sm font-normal"
                />
              </FormField>

              <button
                type="submit"
                disabled={busy}
                className="bg-[#202522] px-5 py-3 text-xs font-bold text-white disabled:opacity-50 sm:col-span-2"
              >
                {busy
                  ? "Saving..."
                  : "Save payment record"}
              </button>

            </form>

            <p className="mt-3 text-[11px] leading-5 text-[#89847b]">
              This is a record entered by the owner. It is not
              independent proof or gateway confirmation of payment.
            </p>

          </section>
        )}

        <div className="mt-6 flex items-start gap-2 text-[11px] leading-5 text-[#89847b]">
          <ShieldCheck
            size={14}
            className="mt-0.5 shrink-0"
          />

          Keep payment receipts and inspection evidence. If a
          disagreement occurs, use Ghumi-Go's dispute/report flow.
        </div>

      </div>
    </main>
  );
}