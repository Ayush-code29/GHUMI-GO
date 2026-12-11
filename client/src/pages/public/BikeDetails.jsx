
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CheckCircle2,
  Fuel,
  MapPin,
  ShieldCheck,
  Star,
  Wallet,
  Gauge,
  CalendarDays,
} from "lucide-react";

import {
  getPublicBikeById,
  getApiErrorMessage,
} from "../../services/api";

const titleCase = (value = "") =>
  value.charAt(0).toUpperCase() + value.slice(1);

export default function BikeDetails() {
  const { bikeId } = useParams();

  const [bike, setBike] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchBike = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getPublicBikeById(bikeId, {
          signal: controller.signal,
        });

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
      <div className="min-h-screen bg-[#f4f0e8] px-5 pb-20 pt-32">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-8 w-1/3 bg-[#e4ded3]" />
          <div className="mt-8 aspect-[16/7] bg-[#e4ded3]" />
          <div className="mt-8 h-5 w-1/2 bg-[#e4ded3]" />
        </div>
      </div>
    );
  }

  if (error || !bike) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#f4f0e8] px-5 text-center">
        <h1 className="text-2xl font-extrabold text-[#202522]">
          Bike unavailable
        </h1>

        <p className="mt-3 max-w-md text-sm leading-6 text-[#77736c]">
          {error ||
            "This bike may have been removed or is no longer available."}
        </p>

        <Link
          to="/consumer"
          className="mt-6 bg-[#202522] px-6 py-3 text-sm font-bold text-white"
        >
          Explore other bikes
        </Link>
      </div>
    );
  }

  const name = `${bike.brand} ${bike.model}`;
  const images = bike.images || [];

  const location = [
    bike.location?.area,
    bike.location?.campus,
  ]
    .filter(Boolean)
    .join(", ");

  const specifications = [
    {
      label: "Model year",
      value: bike.modelYear || "Not specified",
      icon: CalendarDays,
    },
    {
      label: "Vehicle type",
      value: titleCase(bike.bikeType),
      icon: Gauge,
    },
    {
      label: "Fuel type",
      value: titleCase(bike.fuelType),
      icon: Fuel,
    },
    {
      label: "Transmission",
      value: titleCase(bike.transmission),
      icon: Gauge,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f0e8] pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        <Link
          to="/consumer"
          className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-[#55534e] hover:text-[#202522]"
        >
          <ArrowLeft size={16} />
          Back to all bikes
        </Link>

        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">

          {/* LEFT SECTION */}
          <div>

            {/* Bike images */}
            <div className="overflow-hidden bg-[#e7e1d7]">
              {images[0]?.url ? (
                <img
                  src={images[0].url}
                  alt={name}
                  className="aspect-[16/10] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/10] items-center justify-center text-sm text-[#77736c]">
                  No bike image available
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {images.slice(1, 5).map((image, index) => (
                  <div
                    key={image.url || index}
                    className="overflow-hidden bg-[#e7e1d7]"
                  >
                    <img
                      src={image.url}
                      alt={`${name} view ${index + 2}`}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* About */}
            <div className="mt-9 border-b border-[#d8d2c8] pb-7">
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#8b7967]">
                ABOUT THIS RIDE
              </p>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#202522]">
                About the bike
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#66645e]">
                {bike.description}
              </p>
            </div>

            {/* Specifications */}
            <div className="mt-8">
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#8b7967]">
                SPECIFICATIONS
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {specifications.map(
                  ({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="border border-[#ded9cf] bg-white p-4"
                    >
                      <Icon
                        size={18}
                        className="text-[#8b7967]"
                      />

                      <p className="mt-4 text-[10px] text-[#89847b]">
                        {label}
                      </p>

                      <p className="mt-1 text-sm font-bold text-[#202522]">
                        {value}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Features */}
            {bike.features?.length > 0 && (
              <div className="mt-9">
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#8b7967]">
                  FEATURES
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  {bike.features.map((feature) => (
                    <span
                      key={feature}
                      className="flex items-center gap-2 border border-[#ded9cf] bg-white px-4 py-2.5 text-xs font-semibold text-[#55534e]"
                    >
                      <CheckCircle2
                        size={14}
                        className="text-[#657568]"
                      />

                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* RIGHT SECTION */}
          <aside className="border border-[#ded9cf] bg-white p-6 sm:p-8 lg:sticky lg:top-28">

            <span className="inline-flex items-center gap-2 bg-[#edf2eb] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#49634e]">
              <ShieldCheck size={14} />
              Verified listing
            </span>

            <p className="mt-6 text-[10px] font-bold uppercase tracking-[2px] text-[#8b7967]">
              GHUMI-GO LISTING
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#202522]">
              {name}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-sm text-[#77736c]">
              <MapPin size={15} />
              {location || "Campus location"}
            </p>

            {/* Ratings */}
            {Number(bike.averageRating) > 0 && (
              <p className="mt-4 flex items-center gap-2 text-sm font-bold text-[#202522]">
                <Star
                  size={15}
                  fill="#f29f32"
                  stroke="#f29f32"
                />

                {Number(bike.averageRating).toFixed(1)}

                <span className="font-normal text-[#77736c]">
                  ({bike.totalReviews || 0} reviews)
                </span>
              </p>
            )}

            {/* Pricing */}
            <div className="mt-8 border-y border-[#e8e3da] py-6">
              <p className="text-xs text-[#77736c]">
                Rental price per day
              </p>

              <p className="mt-1 text-4xl font-extrabold tracking-tight text-[#202522]">
                ₹{Number(bike.pricePerDay).toLocaleString("en-IN")}
              </p>

              <div className="mt-5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-[#77736c]">
                  <Wallet size={16} />
                  Security deposit
                </span>

                <span className="font-bold text-[#202522]">
                  ₹
                  {Number(
                    bike.securityDeposit || 0
                  ).toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Owner */}
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#8b7967]">
                Listed by
              </p>

              <div className="mt-3 flex items-center gap-3">
                {bike.owner?.profileImage?.url ? (
                  <img
                    src={bike.owner.profileImage.url}
                    alt={bike.owner.name || "Owner"}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e9e4da] text-sm font-bold text-[#202522]">
                    {(bike.owner?.name || "O")
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}

                <div>
                  <p className="text-sm font-bold text-[#202522]">
                    {bike.owner?.name || "Campus owner"}
                  </p>

                  <p className="mt-1 text-xs text-[#77736c]">
                    Ghumi-Go listing owner
                  </p>
                </div>
              </div>
            </div>

            {/* PHASE 3 BOOKING CTA */}
            <Link
              to={`/rent/${bike._id}`}
              className="mt-8 flex min-h-14 w-full items-center justify-center bg-[#f29f32] px-5 text-sm font-extrabold text-[#202522] transition hover:bg-[#e99125]"
            >
              Request this bike
            </Link>

            <p className="mt-4 text-center text-[11px] leading-5 text-[#89847b]">
              Sign in with your student account to request
              this bike. The owner must accept your request
              before your rental is confirmed.
            </p>

          </aside>
        </div>
      </div>
    </div>
  );
}
