
import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import {
  getPublicBikeById,
  getApiErrorMessage,
} from "../../services/api";

import { useAuth } from "../../context/AuthContext";

import BookingRequestForm from "../../components/bookings/BookingRequestForm";

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getWhatsAppNumber = (phone) => {
  let number = String(phone || "").replace(/\D/g, "");

  if (number.startsWith("0") && number.length === 11) {
    number = number.slice(1);
  }

  // Add India's country code when the stored number is a
  // regular 10-digit Indian mobile number.
  if (number.length === 10) {
    number = `91${number}`;
  }

  // Avoid opening WhatsApp with an invalid/short number.
  if (number.length < 10 || number.length > 15) {
    return "";
  }

  return number;
};

export default function BookingRequestPage() {
  const { bikeId } = useParams();

  const navigate = useNavigate();

  const { user } = useAuth();

  const [bike, setBike] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchBike = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPublicBikeById(
          bikeId,
          {
            signal: controller.signal,
          }
        );

        setBike(response.data);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError(getApiErrorMessage(err));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBike();

    return () => controller.abort();
  }, [bikeId]);

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-[#f4f0e8]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d6d0c5] border-t-[#f29f32]" />
      </div>
    );
  }

  if (error || !bike) {
    return (
      <main className="min-h-[65vh] bg-[#f4f0e8] px-5 pt-32 text-center">
        <h1 className="text-2xl font-bold text-[#202522]">
          Unable to load this bike
        </h1>

        <p className="mt-3 text-sm text-[#77736c]">
          {error || "Bike not found."}
        </p>

        <Link
          to="/consumer"
          className="mt-5 inline-block underline"
        >
          Explore bikes
        </Link>
      </main>
    );
  }

  const bikeOwnerId = String(
    bike.owner?._id || bike.owner
  );

  const currentUserId = String(
    user?._id || user?.id
  );

  if (bikeOwnerId === currentUserId) {
    return (
      <main className="min-h-[65vh] bg-[#f4f0e8] px-5 pt-32 text-center">
        <h1 className="text-2xl font-bold text-[#202522]">
          This is your listing
        </h1>

        <p className="mt-3 text-sm text-[#77736c]">
          You cannot create a rental request for your own bike.
        </p>

        <Link
          to="/consumer"
          className="mt-5 inline-block underline"
        >
          Back to bikes
        </Link>
      </main>
    );
  }

  const handleBookingCreated = (result) => {
    const booking = result?.booking || result;

    const bookingId = booking?._id;

    if (!bookingId) {
      navigate("/my-bookings", {
        replace: true,
      });
      return;
    }

    const owner = booking.owner;

    const ownerPhone = getWhatsAppNumber(owner?.phone);

    // Keep the successful booking accessible even if the
    // owner has not added a usable phone number.
    if (!ownerPhone) {
      navigate(`/bookings/${bookingId}`, {
        replace: true,
        state: {
          created: true,
          whatsappUnavailable: true,
        },
      });
      return;
    }

    const message = [
      `Hello ${owner?.name || "Owner"},`,
      "",
      "I have submitted a rental request on Ghumi-Go.",
      "",
      `Booking Number: ${booking.bookingNumber || bookingId}`,
      `Bike: ${bike.brand || ""} ${bike.model || ""}`.trim(),
      `Pickup Date: ${formatDate(booking.startDate)}`,
      `Return Date: ${formatDate(booking.endDate)}`,
      `Pickup Location: ${booking.pickupLocation || ""}`,
      "",
      "Please review my booking request.",
      "",
      `Renter: ${user?.name || "Ghumi-Go student"}`,
      "Thank you!",
    ].join("\n");

    const whatsappUrl =
      `https://wa.me/${ownerPhone}?text=${encodeURIComponent(message)}`;

    window.location.assign(whatsappUrl);
  };

  return (
    <main className="min-h-[70vh] bg-[#f4f0e8] px-5 pb-20 pt-28 sm:px-8">
      <div className="mx-auto max-w-3xl">

        <Link
          to={`/bikes/${bikeId}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#55534e]"
        >
          <ArrowLeft size={16} />
          Back to bike details
        </Link>

        <div className="mt-8 border border-[#ded9cf] bg-white p-6 sm:p-9">

          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#94724a]">
            Reserve a campus ride
          </p>

          <h1 className="mt-3 font-display text-3xl font-bold text-[#202522]">
            Request this bike
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#77736c]">
            Choose your dates and pickup point. The owner will review
            your request before the rental is confirmed.
          </p>

          <div className="mt-6 flex items-center gap-4 border-y border-[#eee9df] py-5">

            <img
              src={
                bike.images?.[0]?.url ||
                "/placeholder-bike.png"
              }
              alt={`${bike.brand} ${bike.model}`}
              className="h-20 w-28 bg-[#eee9df] object-cover"
            />

            <div>
              <h2 className="font-bold text-[#202522]">
                {bike.brand} {bike.model}
              </h2>

              <p className="mt-1 text-xs text-[#77736c]">
                ₹{Number(bike.pricePerDay).toLocaleString("en-IN")} / day
              </p>
            </div>

          </div>

          <p className="mt-5 text-xs text-[#77736c]">
            Signed in as{" "}
            <strong className="text-[#202522]">
              {user?.name || user?.email}
            </strong>
          </p>

        </div>
      </div>

      <BookingRequestForm
        bike={bike}
        onClose={() => navigate(`/bikes/${bikeId}`)}
        onCreated={handleBookingCreated}
      />

    </main>
  );
}
