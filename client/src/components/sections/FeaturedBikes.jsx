
import { ArrowUpRight } from "lucide-react";

const bikes = [
  {
    id: 1,
    name: "Yamaha R15 V4",
    category: "Sporty · Powerful · Stylish",
    price: "₹800",
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1100&q=85",
    alt: "Black sport motorcycle",
  },
  {
    id: 2,
    name: "TVS Apache RTR 160",
    category: "Agile · Reliable · Performance",
    price: "₹650",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1100&q=85",
    alt: "Red and black motorcycle",
  },
  {
    id: 3,
    name: "Hero Xtreme 160R",
    category: "Bold · Efficient · Dynamic",
    price: "₹600",
    image:
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1100&q=85",
    alt: "Modern street motorcycle",
  },
];

export default function FeaturedBikes() {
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

          <a
            href="#bikes"
            className="hidden items-center gap-2 pb-1 text-xs font-bold sm:inline-flex"
          >
            View All Bikes
            <ArrowUpRight size={15} />
          </a>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {bikes.map((bike) => (
            <article
              key={bike.id}
              className="bike-card group overflow-hidden rounded-xl bg-[#ebe3d9]"
            >
              <a href="#bikes" className="block overflow-hidden">
                <div className="h-[220px] overflow-hidden sm:h-[235px]">
                  <img
                    src={bike.image}
                    alt={bike.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
              </a>

              <div className="flex items-center justify-between gap-3 px-5 pb-5 pt-3">
                <div className="min-w-0">
                  <h3 className="truncate text-[15px] font-extrabold text-[#202522]">
                    {bike.name}
                  </h3>

                  <p className="mt-1 text-[10px] text-[#6e6a63]">
                    {bike.category}
                  </p>

                  <p className="mt-3 text-xs font-bold">
                    {bike.price}
                    <span className="ml-1 font-medium text-[#77716a]">
                      / day
                    </span>
                  </p>
                </div>

                <a
                  href="#bikes"
                  aria-label={`Explore ${bike.name}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e1d2c0] transition group-hover:bg-[#202522] group-hover:text-white"
                >
                  <ArrowUpRight size={18} />
                </a>
              </div>
            </article>
          ))}
        </div>

        <a
          href="#bikes"
          className="mt-7 inline-flex items-center gap-2 text-xs font-bold sm:hidden"
        >
          View All Bikes
          <ArrowUpRight size={15} />
        </a>

        <p className="mt-7 text-[10px] text-[#81796e]">
          Sample listings for design preview. Actual availability and rental
          prices will come from the platform.
        </p>

      </div>
    </section>
  );
}
