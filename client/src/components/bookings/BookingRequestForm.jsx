import { useMemo, useState } from "react";
import {
  CalendarDays,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  createBooking,
  getBookingError,
} from "../../services/bookingApi";

const getTomorrow = () => {
  const date = new Date();

  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDays = (start, end) => {
  if (!start || !end) return 0;

  const startDate = new Date(`${start}T00:00:00`);
  const endDate = new Date(`${end}T00:00:00`);

  return Math.ceil(
    (endDate - startDate) / (1000 * 60 * 60 * 24)
  );
};

const money = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

export default function BookingRequestForm({
  bike,
  onClose,
  onCreated,
}) {
  const [form, setForm] = useState({
    startDate: "",
    endDate: "",
    pickupLocation:
      bike.location?.pickupInstructions ||
      bike.location?.area ||
      bike.location?.campus ||
      "MANIT Bhopal",
    notes: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const days = useMemo(() => {
    return getDays(form.startDate, form.endDate);
  }, [form.startDate, form.endDate]);

  const rentalAmount =
    days > 0
      ? days * Number(bike.pricePerDay || 0)
      : 0;

  const securityDeposit = Number(
    bike.securityDeposit || 0
  );

  const totalAmount = rentalAmount + securityDeposit;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (days < 1 || days > 30) {
      setError(
        "Choose a rental duration between 1 and 30 days."
      );
      return;
    }

    if (new Date(`${form.startDate}T00:00:00`) <= new Date()) {
      setError("Pickup date must be in the future.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        bikeId: bike._id,
        pickupLocation: form.pickupLocation.trim(),
        notes: form.notes.trim(),

        startDate: new Date(
          `${form.startDate}T00:00:00`
        ).toISOString(),

        endDate: new Date(
          `${form.endDate}T00:00:00`
        ).toISOString(),
      };

      const result = await createBooking(payload);

      onCreated(result);
    } catch (err) {
      setError(getBookingError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#171714]/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-title"
    >
      <div className="my-auto w-full max-w-xl border border-[#ded9cf] bg-[#fbfaf7] shadow-2xl">

        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#e5dfd5] px-6 py-5 sm:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#94724a]">
              Rental request
            </p>

            <h2
              id="booking-title"
              className="mt-2 text-2xl font-extrabold text-[#202522]"
            >
              {bike.brand} {bike.model}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 text-[#68645d] hover:bg-[#eee9df]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 px-6 py-6 sm:px-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">

            <label className="text-xs font-bold text-[#343832]">
              Pickup date

              <input
                required
                type="date"
                min={getTomorrow()}
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                className="mt-2 w-full border border-[#d8d2c8] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#c17b25]"
              />
            </label>

            <label className="text-xs font-bold text-[#343832]">
              Return date

              <input
                required
                type="date"
                min={form.startDate || getTomorrow()}
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                className="mt-2 w-full border border-[#d8d2c8] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#c17b25]"
              />
            </label>

          </div>

          <label className="block text-xs font-bold text-[#343832]">
            Pickup location

            <input
              required
              minLength={3}
              maxLength={300}
              name="pickupLocation"
              value={form.pickupLocation}
              onChange={handleChange}
              className="mt-2 w-full border border-[#d8d2c8] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#c17b25]"
            />

            <span className="mt-1 flex items-center gap-1 text-[11px] font-normal text-[#827d73]">
              <MapPin size={12} />
              Exact campus pickup point agreed with owner.
            </span>
          </label>

          <label className="block text-xs font-bold text-[#343832]">
            Note to owner

            <span className="font-normal text-[#888277]">
              {" "} (optional)
            </span>

            <textarea
              name="notes"
              maxLength={1000}
              rows={3}
              value={form.notes}
              onChange={handleChange}
              placeholder="Share any details about your rental..."
              className="mt-2 w-full resize-y border border-[#d8d2c8] bg-white px-3 py-3 text-sm font-normal outline-none focus:border-[#c17b25]"
            />
          </label>

          {/* Price summary */}
          <div className="border border-[#e1dbd0] bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#202522]">
              <CalendarDays size={15} />
              Estimated cost
            </div>

            <div className="mt-4 space-y-2 text-sm text-[#716d64]">

              <div className="flex justify-between">
                <span>
                  {days > 0
                    ? `${days} day${days > 1 ? "s" : ""} × ${money(bike.pricePerDay)}`
                    : "Rental amount"}
                </span>

                <strong className="text-[#202522]">
                  {money(rentalAmount)}
                </strong>
              </div>

              <div className="flex justify-between">
                <span>Refundable security deposit</span>

                <strong className="text-[#202522]">
                  {money(securityDeposit)}
                </strong>
              </div>

              <div className="flex justify-between border-t border-[#eee9df] pt-3 text-base">
                <strong className="text-[#202522]">
                  Estimated total
                </strong>

                <strong className="text-[#202522]">
                  {money(totalAmount)}
                </strong>
              </div>

            </div>

            <p className="mt-3 text-[11px] leading-5 text-[#8a8479]">
              Final pricing is confirmed by the owner when accepting
              your request. No online payment is collected by Ghumi-Go.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="border border-[#e7c3bd] bg-[#fff4f1] px-4 py-3 text-sm text-[#a23c31]"
            >
              {error}
            </p>
          )}

          <div className="flex items-start gap-2 text-[11px] leading-5 text-[#827d73]">
            <ShieldCheck size={15} className="mt-0.5 shrink-0" />

            Your request is sent to the bike owner. It is not confirmed
            until the owner accepts it.
          </div>

          <button
            type="submit"
            disabled={
              submitting ||
              days < 1 ||
              days > 30
            }
            className="w-full bg-[#f29f32] px-5 py-4 text-sm font-extrabold text-[#202522] transition hover:bg-[#e99125] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Sending request..."
              : "Send rental request"}
          </button>

        </form>
      </div>
    </div>
  );
}