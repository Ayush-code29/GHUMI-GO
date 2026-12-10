
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  MapPin,
  Star,
} from "lucide-react";

const formatBikeName = (bike) =>
  `${bike.brand || ""} ${bike.model || ""}`.trim();

const BikeCard = ({ bike }) => {
  const image = bike.images?.[0]?.url;
  const ownerName = bike.owner?.name || "Campus owner";
  const location = [
    bike.location?.area,
    bike.location?.campus,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="group overflow-hidden border border-[#ded9cf] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(32,37,34,0.09)]">
      <Link
        to={`/bikes/${bike._id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#e9e4da]"
      >
        {image ? (
          <img
            src={image}
            alt={formatBikeName(bike)}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#77736c]">
            No image available
          </div>
        )}

        <span className="absolute left-4 top-4 bg-[#f4f0e8] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#202522]">
          {bike.bikeType || "Bike"}
        </span>

        <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#f29f32] text-[#202522] transition group-hover:rotate-45">
          <ArrowUpRight size={19} />
        </span>
      </Link>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-extrabold tracking-tight text-[#202522]">
              {formatBikeName(bike)}
            </h3>

            <p className="mt-1 text-xs text-[#77736c]">
              {bike.modelYear || "Model year unavailable"}
            </p>
          </div>

          {Number(bike.averageRating) > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-[#202522]">
              <Star size={13} fill="#f29f32" stroke="#f29f32" />
              {Number(bike.averageRating).toFixed(1)}
            </span>
          )}
        </div>

        {location && (
          <p className="mt-4 flex items-center gap-1.5 truncate text-xs text-[#77736c]">
            <MapPin size={14} className="shrink-0" />
            {location}
          </p>
        )}

        <div className="mt-5 flex items-end justify-between border-t border-[#e8e3da] pt-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#89847b]">
              Rental price
            </p>

            <p className="mt-1 text-xl font-extrabold text-[#202522]">
              ₹{Number(bike.pricePerDay).toLocaleString("en-IN")}
              <span className="ml-1 text-xs font-medium text-[#77736c]">
                / day
              </span>
            </p>
          </div>

          <span className="text-[11px] font-semibold text-[#657568]">
            By {ownerName}
          </span>
        </div>
      </div>
    </article>
  );
};

export default BikeCard;
