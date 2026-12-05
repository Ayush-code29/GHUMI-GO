import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";

const bikes = [
  {
    id: 1,
    name: "Classic Roadster",
    category: "The everyday escape",
    price: "₹800",
    period: "/ day",
    location: "Campus pickup",
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=1000&q=85",
  },
  {
    id: 2,
    name: "Urban Cruiser",
    category: "Made for the long way",
    price: "₹1,000",
    period: "/ day",
    location: "Campus pickup",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=1000&q=85",
  },
  {
    id: 3,
    name: "Street Machine",
    category: "Find your own pace",
    price: "₹900",
    period: "/ day",
    location: "Campus pickup",
    image:
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=1000&q=85",
  },
];

function BikeCard({ bike }) {
  return (
    <article className="group">
      <a
        href="#explore"
        className="relative block aspect-[4/3] overflow-hidden bg-[#e7e2d9]"
      >
        <img
          src={bike.image}
          alt={bike.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
        />

        <span className="absolute left-4 top-4 bg-ivory px-3 py-2 text-[9px] font-bold uppercase tracking-[1.5px] text-charcoal">
          Featured ride
        </span>

        <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-ivory text-charcoal transition-colors group-hover:bg-sage group-hover:text-white">
          <ArrowUpRight size={18} />
        </span>
      </a>

      <div className="flex items-start justify-between gap-4 border-b border-charcoal/15 py-5">
        <div>
          <p className="mb-2 text-[9px] font-bold uppercase tracking-[2px] text-sage">
            {bike.category}
          </p>

          <h3 className="font-display text-[25px] leading-tight text-charcoal">
            {bike.name}
          </h3>

          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-charcoal/50">
            <MapPin size={13} />
            {bike.location}
          </p>
        </div>

        <div className="shrink-0 pt-5 text-right">
          <p className="font-sans text-[19px] font-extrabold text-charcoal">
            {bike.price}
          </p>
          <p className="text-[10px] text-charcoal/45">{bike.period}</p>
        </div>
      </div>
    </article>
  );
}

export default function FeaturedBikes() {
  return (
    <section id="bikes" className="bg-[#faf9f6] py-24 sm:py-32">
      <div className="site-container">
        <div className="mb-12 flex flex-col justify-between gap-7 md:mb-16 md:flex-row md:items-end">
          <div className="max-w-[570px]">
            <p className="section-eyebrow">Find your next ride</p>

            <h2 className="mt-5 font-display text-[clamp(2.7rem,5vw,4.5rem)] leading-[1.02] tracking-[-1.5px]">
              The road is yours
              <br />
              <span className="italic text-sage">to discover.</span>
            </h2>
          </div>

          <div className="max-w-[310px]">
            <p className="text-[13px] leading-7 text-charcoal/55">
              From everyday campus commutes to spontaneous weekend plans.
              Find a motorcycle that fits your journey.
            </p>

            <a
              href="#explore"
              className="mt-5 inline-flex items-center gap-3 border-b border-charcoal/30 pb-2 text-[11px] font-bold uppercase tracking-[1px] transition-colors hover:border-sage hover:text-sage"
            >
              Explore all bikes
              <ArrowRight size={15} />
            </a>
          </div>
        </div>

        <div className="grid gap-x-7 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {bikes.map((bike) => (
            <BikeCard key={bike.id} bike={bike} />
          ))}
        </div>

        <div className="mt-16 border-t border-charcoal/10 pt-7 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[2px] text-charcoal/40">
            Your next journey starts here
          </p>
        </div>
      </div>
    </section>
  );
}