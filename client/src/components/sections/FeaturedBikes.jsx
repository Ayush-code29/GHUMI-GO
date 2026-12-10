
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Fuel,
  Gauge,
  MapPin,
  Star,
} from "lucide-react";

import { getPublicBikes } from "../../services/api";

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const titleCase = (value = "") =>
  value.charAt(0).toUpperCase() + value.slice(1);

function BikeCard({ bike }) {
  const image = bike.images?.[0]?.url;
  const name = `${bike.brand} ${bike.model}`;

  return (
    <article className="group overflow-hidden border border-[#dedbd3] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(23,23,20,0.10)]">
      <Link
        to={`/consumer?search=${encodeURIComponent(name)}`}
        className="relative block h-[235px] overflow-hidden bg-[#e8e5dd]"
        aria-label={`Explore ${name}`}
      >
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#77736b]">
            <Bike size={52} strokeWidth={1} />
          </div>
        )}

        <span className="absolute left-4 top-4 bg-[#171714] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[1.5px] text-white">
          {titleCase(bike.bikeType)}
        </span>

        {bike.averageRating > 0 && (
          <span className="absolute right-4 top-4 flex items-center gap-1 bg-white px-2.5 py-1.5 text-xs font-bold text-[#171714]">
            <Star size={13} fill="#f29f32" stroke="#f29f32" />
            {Number(bike.averageRating).toFixed(1)}
          </span>
        )}
      </Link>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[1.7px] text-[#928a7e]">
              {bike.modelYear || "Campus listing"}
            </p>

            <h3 className="mt-2 truncate font-display text-[23px] leading-tight text-[#202522]">
              {name}
            </h3>
          </div>

          <Link
            to={`/consumer?search=${encodeURIComponent(name)}`}
            aria-label={`View ${name}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#dedbd3] transition group-hover:border-[#f29f32] group-hover:bg-[#f29f32]"
          >
            <ArrowUpRight size={18} />
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#ece9e2] pb-4 text-[11px] text-[#77736b]">
          <span className="flex items-center gap-1.5">
            <Fuel size={14} />
            {titleCase(bike.fuelType)}
          </span>

          <span className="flex items-center gap-1.5">
            <Gauge size={14} />
            {titleCase(bike.transmission)}
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[1.3px] text-[#928a7e]">
              Rental price
            </p>

            <p className="mt-1 text-[22px] font-extrabold text-[#202522]">
              {formatPrice(bike.pricePerDay)}
              <span className="ml-1 text-[11px] font-medium text-[#77736b]">
                / day
              </span>
            </p>
          </div>

          <span className="flex max-w-[120px] items-center gap-1 text-right text-[10px] leading-4 text-[#77736b]">
            <MapPin size={13} className="shrink-0" />
            {bike.location?.area || bike.location?.campus || "Campus"}
          </span>
        </div>

        {bike.totalReviews > 0 && (
          <p className="mt-3 text-[10px] text-[#928a7e]">
            {bike.totalReviews}{" "}
            {bike.totalReviews === 1 ? "review" : "reviews"}
          </p>
        )}
      </div>
    </article>
  );
}

function BikeSkeleton() {
  return (
    <div className="animate-pulse border border-[#dedbd3] bg-white">
      <div className="h-[235px] bg-[#e6e2d9]" />
      <div className="space-y-4 p-6">
        <div className="h-3 w-24 bg-[#e6e2d9]" />
        <div className="h-7 w-3/4 bg-[#e6e2d9]" />
        <div className="h-4 w-full bg-[#e6e2d9]" />
        <div className="h-7 w-1/2 bg-[#e6e2d9]" />
      </div>
    </div>
  );
}

export default function FeaturedBikes() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["featured-bikes"],
    queryFn: () =>
      getPublicBikes({
        page: 1,
        limit: 3,
        sort: "rating",
      }),
  });

  const bikes = data?.data || [];

  return (
    <section id="bikes" className="bg-[#f4f0e8] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[2.5px] text-[#9a7952]">
              Find your next ride
            </p>

            <h2 className="max-w-xl font-display text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.98] tracking-[-2px] text-[#202522]">
              Your next ride
              <br />
              is closer than you think.
            </h2>

            <p className="mt-4 max-w-md text-sm leading-7 text-[#77736b]">
              Explore bikes listed by fellow students. Find a ride that
              fits your plans and your campus routine.
            </p>
          </div>

          <Link
            to="/consumer"
            className="inline-flex w-fit items-center gap-2 border-b border-[#202522]/30 pb-2 text-xs font-bold text-[#202522] transition hover:border-[#f29f32]"
          >
            Explore all bikes
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {isLoading && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <BikeSkeleton key={index} />
            ))}
          </div>
        )}

        {isError && (
          <div className="border border-[#e2c9bd] bg-[#fbf3ee] px-6 py-8">
            <p className="font-bold text-[#8f3f2e]">
              We couldn't load the bike listings.
            </p>
            <p className="mt-2 text-sm text-[#775f55]">
              {error?.response?.data?.message ||
                "Please check your connection and try again."}
            </p>
          </div>
        )}

        {!isLoading && !isError && bikes.length === 0 && (
          <div className="border border-[#dedbd3] bg-white px-6 py-12 text-center">
            <Bike className="mx-auto text-[#a49b8d]" size={38} strokeWidth={1.2} />
            <h3 className="mt-5 font-display text-2xl text-[#202522]">
              No bikes listed yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77736b]">
              There are no approved and available bikes at the moment.
              Check back soon or become the first student to list a ride.
            </p>
            <Link
              to="/host"
              className="mt-6 inline-flex items-center gap-2 bg-[#f29f32] px-5 py-3 text-xs font-extrabold text-[#171714] transition hover:bg-[#e58e22]"
            >
              List your bike
              <ArrowRight size={15} />
            </Link>
          </div>
        )}

        {!isLoading && !isError && bikes.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {bikes.map((bike) => (
              <BikeCard key={bike._id} bike={bike} />
            ))}
          </div>
        )}

        <p className="mt-6 text-[10px] leading-5 text-[#928a7e]">
          Listings shown are approved by the platform and currently marked
          available. Availability may change when an owner updates a listing.
        </p>
      </div>
    </section>
  );
}
