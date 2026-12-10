
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowDownWideNarrow,
  ArrowRight,
  Bike,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Fuel,
  Gauge,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { getPublicBikes } from "../../services/api";

const INITIAL_FILTERS = {
  bikeType: "",
  fuelType: "",
  transmission: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

const BIKE_TYPES = [
  { label: "All types", value: "" },
  { label: "Motorcycles", value: "motorcycle" },
  { label: "Scooters", value: "scooter" },
  { label: "Electric", value: "electric" },
];

const FUEL_TYPES = [
  { label: "Any fuel", value: "" },
  { label: "Petrol", value: "petrol" },
  { label: "Diesel", value: "diesel" },
  { label: "Electric", value: "electric" },
  { label: "Hybrid", value: "hybrid" },
];

const SORT_OPTIONS = [
  { label: "Newest first", value: "newest" },
  { label: "Price: low to high", value: "price_asc" },
  { label: "Price: high to low", value: "price_desc" },
  { label: "Top rated", value: "rating" },
];

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount || 0);

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] font-bold uppercase tracking-[1px] text-[#77736b]">
        {label}
      </span>

      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none border border-[#ded8ce] bg-white px-3 pr-9 text-sm text-[#202522] outline-none transition focus:border-[#b17b3e]"
        >
          {options.map((option) => (
            <option key={option.value || "all"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#77736b]"
        />
      </div>
    </label>
  );
}

function BikeCard({ bike }) {
  const image = bike.images?.[0]?.url;
  const ownerName = bike.owner?.name || "Campus student";
  const campus = bike.location?.campus || "Campus";
  const rating = Number(bike.averageRating || 0);
  const bikeName = `${bike.brand} ${bike.model}`;

  return (
    <article className="group overflow-hidden border border-[#e2ddd4] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#c7b99f] hover:shadow-[0_18px_45px_-30px_rgba(32,37,34,0.35)]">
      <div className="relative h-[220px] overflow-hidden bg-[#e9e4da] sm:h-[235px]">
        {image ? (
          <img
            src={image}
            alt={bikeName}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#a69b89]">
            <Bike size={54} strokeWidth={1} />
          </div>
        )}

        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 bg-[#f4f0e8] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[1px] text-[#385d43]">
          <Check size={12} />
          Verified listing
        </span>

        <span className="absolute bottom-4 right-4 bg-[#171714]/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[1px] text-white">
          {bike.bikeType || "Bike"}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#9a7952]">
              {bike.modelYear || "—"} · {bike.fuelType || "—"}
            </p>

            <h3 className="mt-2 truncate font-display text-[22px] font-bold leading-tight text-[#202522]">
              {bikeName}
            </h3>
          </div>

          {rating > 0 && (
            <div className="shrink-0 text-right">
              <p className="text-sm font-extrabold text-[#202522]">
                {rating.toFixed(1)}
                <span className="ml-1 text-[#b17b3e]">★</span>
              </p>
              <p className="mt-0.5 text-[9px] text-[#8b857b]">
                {bike.totalReviews || 0} reviews
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-b border-[#eeeae3] pb-4 text-[11px] text-[#77736b]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={13} />
            {bike.location?.area || campus}
          </span>

          <span className="inline-flex items-center gap-1.5 capitalize">
            <Gauge size={13} />
            {bike.transmission || "—"}
          </span>

          <span className="inline-flex items-center gap-1.5 capitalize">
            <Fuel size={13} />
            {bike.fuelType || "—"}
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] text-[#8b857b]">
              Rent per day
            </p>
            <p className="mt-1 text-xl font-extrabold tracking-tight text-[#202522]">
              ₹{formatPrice(bike.pricePerDay)}
              <span className="ml-1 text-[11px] font-medium text-[#8b857b]">
                / day
              </span>
            </p>

            {bike.securityDeposit > 0 && (
              <p className="mt-1 text-[10px] text-[#8b857b]">
                ₹{formatPrice(bike.securityDeposit)} security deposit
              </p>
            )}
          </div>

          <div className="max-w-[115px] text-right">
            <p className="truncate text-[10px] font-semibold text-[#202522]">
              {ownerName}
            </p>
            <p className="mt-1 text-[9px] text-[#8b857b]">
              Listed by student
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

function BikeCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden border border-[#e2ddd4] bg-white">
      <div className="h-[220px] bg-[#e9e4da]" />
      <div className="space-y-4 p-5">
        <div className="h-3 w-24 bg-[#e9e4da]" />
        <div className="h-6 w-3/4 bg-[#e9e4da]" />
        <div className="h-4 w-full bg-[#e9e4da]" />
        <div className="h-8 w-1/2 bg-[#e9e4da]" />
      </div>
    </div>
  );
}

function FilterPanel({
  filters,
  setFilters,
  onReset,
  onApply,
  mobile = false,
}) {
  const update = (key, value) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  };

  return (
    <div className={mobile ? "space-y-6" : "space-y-6"}>
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl font-bold text-[#202522]">
          Filters
        </h3>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9a7952] hover:text-[#202522]"
        >
          <RotateCcw size={12} />
          Reset all
        </button>
      </div>

      <div className="space-y-5">
        <FilterSelect
          label="Vehicle type"
          value={filters.bikeType}
          onChange={(value) => update("bikeType", value)}
          options={BIKE_TYPES}
        />

        <FilterSelect
          label="Fuel type"
          value={filters.fuelType}
          onChange={(value) => update("fuelType", value)}
          options={FUEL_TYPES}
        />

        <FilterSelect
          label="Transmission"
          value={filters.transmission}
          onChange={(value) => update("transmission", value)}
          options={[
            { label: "Any transmission", value: "" },
            { label: "Manual", value: "manual" },
            { label: "Automatic", value: "automatic" },
          ]}
        />
      </div>

      <div className="border-t border-[#e8e2d8] pt-5">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[1px] text-[#77736b]">
          Daily rental budget
        </p>

        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="mb-1.5 block text-[10px] text-[#8b857b]">
              Minimum (₹)
            </span>
            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(event) => update("minPrice", event.target.value)}
              placeholder="Min"
              className="h-11 w-full border border-[#ded8ce] bg-white px-3 text-sm outline-none focus:border-[#b17b3e]"
            />
          </label>

          <label>
            <span className="mb-1.5 block text-[10px] text-[#8b857b]">
              Maximum (₹)
            </span>
            <input
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(event) => update("maxPrice", event.target.value)}
              placeholder="Max"
              className="h-11 w-full border border-[#ded8ce] bg-white px-3 text-sm outline-none focus:border-[#b17b3e]"
            />
          </label>
        </div>
      </div>

      {mobile && (
        <button
          type="button"
          onClick={onApply}
          className="flex h-12 w-full items-center justify-center gap-2 bg-[#f29f32] text-sm font-extrabold text-[#171714] transition hover:bg-[#e8952d]"
        >
          Show bikes
          <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

export default function Consumer() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") || ""
  );
  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    bikeType: searchParams.get("bikeType") || "",
  });

  const [page, setPage] = useState(1);
  const [bikes, setBikes] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [appliedSearch, setAppliedSearch] = useState(
    searchParams.get("search") || ""
  );

  const requestParams = useMemo(() => {
    const params = {
      page,
      limit: 9,
      sort: filters.sort,
    };

    if (appliedSearch.trim()) params.search = appliedSearch.trim();

    [
      "bikeType",
      "fuelType",
      "transmission",
      "minPrice",
      "maxPrice",
    ].forEach((key) => {
      const value = filters[key];
      if (value !== "") params[key] = value;
    });

    return params;
  }, [page, filters, appliedSearch]);

  useEffect(() => {
    let ignore = false;

    const fetchBikes = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getPublicBikes(requestParams);

        if (ignore) return;

        setBikes(Array.isArray(response.data) ? response.data : []);
        setPagination(response.pagination || null);
      } catch (err) {
        if (ignore) return;

        setBikes([]);
        setPagination(null);
        setError(
          err.response?.data?.message ||
            "We couldn't load the bikes right now. Please try again."
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchBikes();

    return () => {
      ignore = true;
    };
  }, [requestParams]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());

    const nextParams = new URLSearchParams(searchParams);

    if (searchInput.trim()) {
      nextParams.set("search", searchInput.trim());
    } else {
      nextParams.delete("search");
    }

    setSearchParams(nextParams, { replace: true });
  };

  const applyFilters = () => {
    setPage(1);
    setMobileFiltersOpen(false);
  };

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
    setSearchInput("");
    setAppliedSearch("");
    setSearchParams({}, { replace: true });
    setMobileFiltersOpen(false);
  };

  const hasFilters =
    appliedSearch ||
    filters.bikeType ||
    filters.fuelType ||
    filters.transmission ||
    filters.minPrice !== "" ||
    filters.maxPrice !== "";

  const total = pagination?.total ?? bikes.length;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <main className="min-h-screen bg-[#f4f0e8] pb-20 pt-28">
      {/* Page heading */}
      <section className="border-b border-[#ded8ce]">
        <div className="mx-auto max-w-7xl px-5 pb-9 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[2.5px] text-[#9a7952]">
                Ghumi-Go / Explore
              </p>

              <h1 className="font-display text-[clamp(2.8rem,6vw,5rem)] font-bold leading-[0.95] tracking-[-2px] text-[#202522]">
                Find your
                <br className="sm:hidden" /> next ride.
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#77736b]">
                Explore bikes listed by students around your campus.
                Compare the details, find a ride that fits your budget
                and plan your next journey.
              </p>
            </div>

            <div className="hidden border-l border-[#d8d0c3] pl-5 sm:block">
              <p className="font-display text-3xl font-bold text-[#202522]">
                {loading ? "—" : total}
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[1.5px] text-[#8b857b]">
                Available listings
              </p>
            </div>
          </div>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 flex flex-col gap-2 border border-[#ded8ce] bg-white p-2 sm:flex-row sm:items-center"
          >
            <div className="flex min-h-[48px] flex-1 items-center gap-3 px-3">
              <Search size={18} className="shrink-0 text-[#9a7952]" />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by bike name, brand or model..."
                className="w-full bg-transparent text-sm text-[#202522] outline-none placeholder:text-[#aaa49a]"
              />
            </div>

            <button
              type="submit"
              className="flex min-h-[48px] items-center justify-center gap-2 bg-[#f29f32] px-7 text-sm font-extrabold text-[#171714] transition hover:bg-[#e8952d]"
            >
              Search bikes
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </section>

      {/* Listings and filters */}
      <section className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 lg:px-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-[#9a7952]">
              Explore the collection
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#202522]">
              Available bikes
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex h-10 items-center gap-2 border border-[#d8d0c3] bg-white px-3 text-xs font-bold text-[#202522] lg:hidden"
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <label className="relative flex h-10 items-center gap-2 border border-[#d8d0c3] bg-white px-3">
              <ArrowDownWideNarrow
                size={15}
                className="text-[#9a7952]"
              />
              <select
                value={filters.sort}
                onChange={(event) => {
                  setFilters((current) => ({
                    ...current,
                    sort: event.target.value,
                  }));
                  setPage(1);
                }}
                className="max-w-[155px] appearance-none bg-transparent pr-4 text-xs font-semibold text-[#202522] outline-none"
                aria-label="Sort bikes"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2 text-[#77736b]"
              />
            </label>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[245px_minmax(0,1fr)]">
          {/* Desktop filter sidebar */}
          <aside className="hidden self-start border border-[#ded8ce] bg-[#f8f6f0] p-5 lg:sticky lg:top-24 lg:block">
            <FilterPanel
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
            />

            <button
              type="button"
              onClick={applyFilters}
              className="mt-7 flex h-11 w-full items-center justify-center gap-2 bg-[#202522] text-xs font-bold text-white transition hover:bg-[#343b35]"
            >
              Apply filters
              <ArrowRight size={15} />
            </button>
          </aside>

          {/* Bikes */}
          <div className="min-w-0">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-xs text-[#77736b]">
                {loading
                  ? "Finding available rides..."
                  : `Showing ${bikes.length} of ${total} bikes`}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9a7952] hover:text-[#202522]"
                >
                  <X size={13} />
                  Clear filters
                </button>
              )}
            </div>

            {error && (
              <div className="border border-[#e5c7bd] bg-[#fff8f5] p-6">
                <p className="font-bold text-[#8d4033]">
                  Couldn't load bikes
                </p>
                <p className="mt-2 text-sm leading-6 text-[#795d56]">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => setPage((current) => current)}
                  className="mt-4 text-xs font-bold text-[#8d4033] underline underline-offset-4"
                >
                  Try again
                </button>
              </div>
            )}

            {!error && loading && (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <BikeCardSkeleton key={index} />
                ))}
              </div>
            )}

            {!loading && !error && bikes.length === 0 && (
              <div className="flex min-h-[360px] flex-col items-center justify-center border border-dashed border-[#d5cdbf] bg-[#f8f6f0] px-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center border border-[#ded8ce] bg-white text-[#a28c6e]">
                  <Bike size={29} strokeWidth={1.3} />
                </div>

                <h3 className="mt-6 font-display text-2xl font-bold text-[#202522]">
                  No rides found.
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-[#77736b]">
                  We couldn't find bikes matching your search or filters.
                  Try changing your filters or clearing your search.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex items-center gap-2 bg-[#202522] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#343b35]"
                >
                  <RotateCcw size={14} />
                  Clear all filters
                </button>
              </div>
            )}

            {!loading && !error && bikes.length > 0 && (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {bikes.map((bike) => (
                    <BikeCard key={bike._id} bike={bike} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#ded8ce] pt-6">
                    <p className="text-xs text-[#77736b]">
                      Page {pagination?.page || page} of {totalPages}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!pagination?.hasPreviousPage && page <= 1}
                        onClick={() => {
                          setPage((current) => Math.max(1, current - 1));
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="flex h-10 w-10 items-center justify-center border border-[#d8d0c3] bg-white text-[#202522] transition hover:border-[#b17b3e] disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Previous page"
                      >
                        <ChevronLeft size={17} />
                      </button>

                      <span className="flex h-10 min-w-10 items-center justify-center bg-[#202522] px-3 text-xs font-bold text-white">
                        {page}
                      </span>

                      <button
                        type="button"
                        disabled={
                          pagination
                            ? !pagination.hasNextPage
                            : page >= totalPages
                        }
                        onClick={() => {
                          setPage((current) =>
                            Math.min(totalPages, current + 1)
                          );
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="flex h-10 w-10 items-center justify-center border border-[#d8d0c3] bg-white text-[#202522] transition hover:border-[#b17b3e] disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Next page"
                      >
                        <ChevronRight size={17} />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <div className="absolute bottom-0 right-0 top-0 w-[min(88%,390px)] overflow-y-auto bg-[#f4f0e8] p-6 shadow-2xl">
            <div className="mb-7 flex items-center justify-between">
              <p className="font-display text-2xl font-bold text-[#202522]">
                Refine your search
              </p>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-9 w-9 items-center justify-center border border-[#ded8ce] bg-white"
                aria-label="Close filter panel"
              >
                <X size={17} />
              </button>
            </div>

            <FilterPanel
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
              onApply={applyFilters}
              mobile
            />
          </div>
        </div>
      )}
    </main>
  );
}
