
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import BikeCard from "../bikes/BikeCard";
import {
  getPublicBikes,
  getApiErrorMessage,
} from "../../services/api";

export default function FeaturedBikes() {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchFeaturedBikes = async () => {
      try {
        const response = await getPublicBikes(
          {
            page: 1,
            limit: 3,
            sort: "newest",
          },
          { signal: controller.signal }
        );

        setBikes(response.data || []);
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

    fetchFeaturedBikes();

    return () => controller.abort();
  }, []);

  return (
    <section id="bikes" className="bg-[#f4f0e8] py-20 sm:py-24">
      <div className="site-container">
        <div className="mb-9 flex items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[1.5px] text-[#8b7967]">
              OUR BIKES
            </p>

            <h2 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-none tracking-[-1.5px]">
              Choose Your Ride
            </h2>
          </div>

          <Link
            to="/consumer"
            className="hidden items-center gap-2 pb-1 text-xs font-bold sm:inline-flex"
          >
            View All Bikes
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {loading && (
          <div className="grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse bg-white"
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
          <div className="border border-[#ded9cf] bg-white p-8 text-center">
            <p className="text-sm font-semibold text-[#77736c]">
              Featured rides could not be loaded right now.
            </p>

            <Link
              to="/consumer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#202522] underline underline-offset-4"
            >
              Explore all bikes
              <ArrowUpRight size={15} />
            </Link>
          </div>
        )}

        {!loading && !error && bikes.length === 0 && (
          <div className="border border-[#ded9cf] bg-white px-6 py-12 text-center">
            <p className="text-sm text-[#77736c]">
              No approved bikes are available yet.
            </p>

            <Link
              to="/consumer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#202522] underline underline-offset-4"
            >
              Explore marketplace
              <ArrowUpRight size={15} />
            </Link>
          </div>
        )}

        {!loading && !error && bikes.length > 0 && (
          <div className="grid gap-5 md:grid-cols-3">
            {bikes.map((bike) => (
              <BikeCard key={bike._id} bike={bike} />
            ))}
          </div>
        )}

        <Link
          to="/consumer"
          className="mt-7 inline-flex items-center gap-2 text-xs font-bold sm:hidden"
        >
          View All Bikes
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </section>
  );
}
