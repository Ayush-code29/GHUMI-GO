
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import BikeCard from "../../components/bikes/BikeCard";
import {
  getPublicBikes,
  getApiErrorMessage,
} from "../../services/api";

const initialFilters = {
  search: "",
  bikeType: "",
  fuelType: "",
  transmission: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

export default function Consumer() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState(() => ({
    ...initialFilters,
    search: searchParams.get("search") || "",
    bikeType: searchParams.get("bikeType") || "",
    fuelType: searchParams.get("fuelType") || "",
    transmission: searchParams.get("transmission") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sort: searchParams.get("sort") || "newest",
  }));

  const [bikes, setBikes] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentPage = Math.max(
    1,
    Number(searchParams.get("page")) || 1
  );

  const queryString = searchParams.toString();

  useEffect(() => {
    const controller = new AbortController();

    const fetchBikes = async () => {
      setLoading(true);
      setError("");

      try {
        const params = Object.fromEntries(
          new URLSearchParams(queryString)
        );

        const response = await getPublicBikes(
          {
            ...params,
            page: currentPage,
            limit: 9,
          },
          { signal: controller.signal }
        );

        setBikes(response.data || []);
        setPagination(
          response.pagination || {
            page: 1,
            total: response.data?.length || 0,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          }
        );
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError(getApiErrorMessage(err));
          setBikes([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBikes();

    return () => controller.abort();
  }, [queryString, currentPage]);

  useEffect(() => {
    setFilters({
      ...initialFilters,
      search: searchParams.get("search") || "",
      bikeType: searchParams.get("bikeType") || "",
      fuelType: searchParams.get("fuelType") || "",
      transmission: searchParams.get("transmission") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      sort: searchParams.get("sort") || "newest",
    });
  }, [queryString]);

  const updateFilter = (key, value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const applyFilters = (event) => {
    event.preventDefault();

    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "" && value !== "newest") {
        params.set(key, value);
      }
    });

    params.set("page", "1");
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setSearchParams({});
  };

  const changePage = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(page));
    setSearchParams(params);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const hasFilters = Object.entries(filters).some(
    ([key, value]) =>
      key !== "sort" && value !== ""
  );

  return (
    <div className="min-h-screen bg-[#f4f0e8] pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 border-b border-[#d8d2c8] pb-8">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[2px] text-[#8b7967]">
            GHUMI-GO MARKETPLACE
          </p>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h1 className="font-['Bricolage_Grotesque',sans-serif] text-4xl font-extrabold tracking-tight text-[#202522] sm:text-6xl">
                Find your next ride.
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#77736c] sm:text-base">
                Discover bikes and scooters listed by fellow
                students around your campus.
              </p>
            </div>

            <Link
              to="/"
              className="flex w-fit items-center gap-2 text-sm font-bold text-[#202522] underline decoration-[#b9a58a] underline-offset-4"
            >
              <ArrowLeft size={15} />
              Back to home
            </Link>
          </div>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="border border-[#ded9cf] bg-white p-5">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#202522]">
                <SlidersHorizontal size={16} />
                Refine your search
              </h2>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-[#9b6130] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            <form onSubmit={applyFilters} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold text-[#55534e]">
                  Search
                </label>

                <div className="flex items-center border border-[#ded9cf] px-3">
                  <Search size={15} className="shrink-0 text-[#8b867e]" />

                  <input
                    value={filters.search}
                    onChange={(event) =>
                      updateFilter("search", event.target.value)
                    }
                    placeholder="Activa, Honda..."
                    className="h-11 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#55534e]">
                  Vehicle type
                </label>

                <select
                  value={filters.bikeType}
                  onChange={(event) =>
                    updateFilter("bikeType", event.target.value)
                  }
                  className="h-11 w-full border border-[#ded9cf] bg-white px-3 text-sm outline-none focus:border-[#b9a58a]"
                >
                  <option value="">All vehicles</option>
                  <option value="motorcycle">Motorcycles</option>
                  <option value="scooter">Scooters</option>
                  <option value="electric">Electric</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#55534e]">
                  Fuel type
                </label>

                <select
                  value={filters.fuelType}
                  onChange={(event) =>
                    updateFilter("fuelType", event.target.value)
                  }
                  className="h-11 w-full border border-[#ded9cf] bg-white px-3 text-sm outline-none focus:border-[#b9a58a]"
                >
                  <option value="">Any fuel type</option>
                  <option value="petrol">Petrol</option>
                  <option value="electric">Electric</option>
                  <option value="diesel">Diesel</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#55534e]">
                  Transmission
                </label>

                <select
                  value={filters.transmission}
                  onChange={(event) =>
                    updateFilter("transmission", event.target.value)
                  }
                  className="h-11 w-full border border-[#ded9cf] bg-white px-3 text-sm outline-none focus:border-[#b9a58a]"
                >
                  <option value="">Any transmission</option>
                  <option value="manual">Manual</option>
                  <option value="automatic">Automatic</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#55534e]">
                  Daily rental price
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min ₹"
                    value={filters.minPrice}
                    onChange={(event) =>
                      updateFilter("minPrice", event.target.value)
                    }
                    className="h-11 w-full border border-[#ded9cf] px-3 text-sm outline-none focus:border-[#b9a58a]"
                  />

                  <input
                    type="number"
                    min="0"
                    placeholder="Max ₹"
                    value={filters.maxPrice}
                    onChange={(event) =>
                      updateFilter("maxPrice", event.target.value)
                    }
                    className="h-11 w-full border border-[#ded9cf] px-3 text-sm outline-none focus:border-[#b9a58a]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#202522] text-sm font-bold text-white transition hover:bg-[#39433c]"
              >
                Apply filters
                <ArrowRight size={16} />
              </button>
            </form>
          </aside>

          <section className="min-w-0">
            <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#d8d2c8] pb-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-bold text-[#202522]">
                  {loading
                    ? "Finding available rides..."
                    : `${pagination.total} rides found`}
                </p>

                <p className="mt-1 text-xs text-[#77736c]">
                  Showing verified and available listings
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label
                  htmlFor="bike-sort"
                  className="text-xs font-semibold text-[#77736c]"
                >
                  Sort by
                </label>

                <select
                  id="bike-sort"
                  value={filters.sort}
                  onChange={(event) => {
                    const value = event.target.value;
                    updateFilter("sort", value);

                    const params = new URLSearchParams(searchParams);
                    if (value === "newest") {
                      params.delete("sort");
                    } else {
                      params.set("sort", value);
                    }
                    params.set("page", "1");
                    setSearchParams(params);
                  }}
                  className="h-10 border border-[#ded9cf] bg-white px-3 text-xs font-semibold text-[#202522] outline-none"
                >
                  <option value="newest">Newest first</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="rating">Top rated</option>
                </select>
              </div>
            </div>

            {loading && (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse border border-[#ded9cf] bg-white"
                  >
                    <div className="aspect-[4/3] bg-[#e5e0d7]" />
                    <div className="space-y-3 p-5">
                      <div className="h-4 w-2/3 bg-[#e5e0d7]" />
                      <div className="h-3 w-1/2 bg-[#e5e0d7]" />
                      <div className="h-5 w-1/3 bg-[#e5e0d7]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="border border-[#e5c7c2] bg-[#fff8f6] p-8 text-center">
                <p className="font-bold text-[#9d3f36]">
                  Could not load bikes
                </p>
                <p className="mt-2 text-sm text-[#77736c]">{error}</p>
                <button
                  onClick={() => setSearchParams(searchParams)}
                  className="mt-5 bg-[#202522] px-5 py-3 text-sm font-bold text-white"
                >
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && bikes.length === 0 && (
              <div className="border border-[#ded9cf] bg-white px-6 py-16 text-center">
                <Bike size={35} className="mx-auto text-[#9b958b]" />

                <h3 className="mt-5 text-xl font-extrabold text-[#202522]">
                  No rides found
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#77736c]">
                  Try changing your search or removing a few filters
                  to discover more campus rides.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-6 bg-[#f29f32] px-6 py-3 text-sm font-bold text-[#202522]"
                >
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

                {pagination.totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <button
                      disabled={!pagination.hasPreviousPage}
                      onClick={() => changePage(currentPage - 1)}
                      className="flex h-10 items-center gap-2 border border-[#d8d2c8] bg-white px-4 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ArrowLeft size={14} />
                      Previous
                    </button>

                    <span className="px-3 text-xs font-semibold text-[#77736c]">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>

                    <button
                      disabled={!pagination.hasNextPage}
                      onClick={() => changePage(currentPage + 1)}
                      className="flex h-10 items-center gap-2 border border-[#d8d2c8] bg-white px-4 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
