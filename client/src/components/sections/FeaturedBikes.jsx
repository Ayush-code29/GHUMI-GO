
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Bike, MapPin } from "lucide-react";

import { getPublicBikes } from "../../services/api";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN").format(amount || 0);

function FeaturedBikeCard({ bike }) {
  const image = bike.images?.[0]?.url;
  const name = `${bike.brand} ${bike.model}`;

  return (
    <article className="group overflow-hidden border border-[#e2ddd4] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_-30px_rgba(32,37,34,0.35)]">
      <Link
        to={`/consumer?search=${encodeURIComponent(name)}`}
        className="block"
        aria-label={`Find ${name}`}
      >
        <div className="relative h-[220px] overflow-hidden bg-[#e9e4da] sm:h-[235px]">
          {image ? (
            <img
              src={image}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[#a69b89]">
              <Bike size={48} strokeWidth={1.1} />
            </div>
          )}

          <span className="absolute left-4 top-4 bg-[#f4f0e8] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[1px] text-[#385d43]">
            Verified listing
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 p-5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[1.3px] text-[#9a7952]">
              {bike.modelYear} · {bike.bikeType}
            </p>

            <h3 className="mt-2 truncate font-display text-xl font-bold text-[#202522]">
              {name}
            </h3>

            <p className="mt-2 flex items-center gap-1.5 truncate text-[10px] text-[#77736b]">
              <MapPin size={12} />
              {bike.location?.area || bike.location?.campus || "Campus"}
            </p>

            <p className="mt-3 text-sm font-extrabold text-[#202522]">
              ₹{formatPrice(bike.pricePerDay)}
              <span className="ml-1 text-[10px] font-medium text-[#77736b]">
                / day
              </span>
            </p>
          </div>

          <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#f0e6d8] text-[#202522] transition group-hover:bg-[#f29f32]">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </Link>
    </article>
  );
}

export default function FeaturedBikes() {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const fetchFeaturedBikes = async () => {
      try {
        const response = await getPublicBikes({
          page: 1,
          limit: 3,
          sort: "newest",
        });

        if (!ignore) {
          setBikes(Array.isArray(response.data) ? response.data : []);
        }
      } catch {
        if (!ignore) setBikes([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchFeaturedBikes();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section id="bikes" className="bg-[#f4f0e8] py-20 sm:py-24">
      <div className="site-container">
        <div className="mb-9 flex items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-[10px] font-bold tracking-[1.8px] text-[#9a7952]">
              CAMPUS LISTINGS
            </p>

            <h2 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-none tracking-[-1.5px] text-[#202522]">
              Choose your ride.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#77736b]">
              A look at the latest bikes listed by students in your campus
              community.
            </p>
          </div>

          <Link
            to="/consumer"
            className="hidden items-center gap-2 border-b border-[#202522]/30 pb-2 text-xs font-bold text-[#202522] transition hover:border-[#b17b3e] hover:text-[#9a7952] sm:inline-flex"
          >
            View all bikes
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {loading && (
          <div className="grid gap-5 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse border border-[#e2ddd4] bg-white"
              >
                <div className="h-[235px] bg-[#e9e4da]" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-20 bg-[#e9e4da]" />
                  <div className="h-6 w-3/4 bg-[#e9e4da]" />
                  <div className="h-4 w-1/2 bg-[#e9e4da]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && bikes.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {bikes.map((bike) => (
              <FeaturedBikeCard key={bike._id} bike={bike} />
            ))}
          </div>
        )}

        {!loading && bikes.length === 0 && (
          <div className="border border-dashed border-[#d5cdbf] bg-[#f8f6f0] px-6 py-12 text-center">
            <Bike
              size={35}
              strokeWidth={1.2}
              className="mx-auto text-[#a28c6e]"
            />
            <h3 className="mt-4 font-display text-xl font-bold text-[#202522]">
              New rides are on the way.
            </h3>
            <p className="mt-2 text-sm text-[#77736b]">
              Approved campus listings will appear here when available.
            </p>
          </div>
        )}

        <Link
          to="/consumer"
          className="mt-7 inline-flex items-center gap-2 text-xs font-bold text-[#202522] transition hover:text-[#9a7952] sm:hidden"
        >
          View all bikes
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </section>
  );
}
