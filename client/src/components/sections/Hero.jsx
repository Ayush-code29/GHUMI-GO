import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

/*
  Optional font (add once in index.html <head>). Without it the fallback stack is used.
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
*/

const HERO_IMAGE = "/hero-bg.png";

const QUICK_PICKS = [
  { label: "Motorbikes", query: "bike" },
  { label: "Scooters", query: "scooter" },
  
];

const display = "font-['Bricolage_Grotesque',ui-sans-serif,system-ui,sans-serif]";
const body = "font-['Figtree',ui-sans-serif,system-ui,sans-serif]";

export default function Hero() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(
      query ? `/consumer?search=${encodeURIComponent(query)}` : "/consumer"
    );
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className={`${body} relative isolate flex min-h-[640px] items-end overflow-hidden bg-[#10141a] text-white lg:min-h-[min(820px,100svh)] lg:items-center`}
    >
      <style>{`
        @keyframes hero-settle {
          from { transform: scale(1.06); }
          to   { transform: scale(1); }
        }
        .hero-settle { animation: hero-settle 1.6s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .hero-settle { animation: none; } }
      `}</style>

      {/* Photo */}
      <img
        src={HERO_IMAGE}
        alt=""
        aria-hidden="true"
        fetchpriority="high"
        decoding="async"
        className="hero-settle absolute inset-0 -z-20 h-full w-full object-cover object-[center_55%]"
      />

      {/* One scrim, shaped to where the text sits (bottom on mobile, left on desktop) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#10141a]/90 via-[#10141a]/60 to-[#10141a]/15 lg:bg-gradient-to-r lg:from-[#10141a]/85 lg:via-[#10141a]/50 lg:to-[#10141a]/0"
      />

      <div className="mx-auto w-full max-w-7xl px-5 pb-14 pt-32 sm:px-8 lg:px-10 lg:pb-20 lg:pt-36">
        <div className="max-w-2xl">
          <h1
            id="hero-heading"
            className={`${display} max-w-[15ch] text-[2.9rem] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-[4.75rem]`}
          >
            Borrow a bike from the hostel next door.
          </h1>

          {/* The facts that used to sit in an icon strip now live in the copy */}
          <p className="mt-5 max-w-[46ch] text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
            MANIT students list their bikes, scooters and cycles. Every owner is
            ID-verified, and you pick up and return on campus.
          </p>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)] sm:flex-row sm:items-center"
          >
            <label htmlFor="hero-bike-search" className="sr-only">
              Search bikes, scooters
            </label>

            <div className="flex min-h-[56px] flex-1 items-center px-4">
              <input
                id="hero-bike-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Try “Activa” or “Splendor”"
                autoComplete="off"
                className="w-full bg-transparent text-base font-medium text-[#10141a] outline-none placeholder:font-normal placeholder:text-[#10141a]/45"
              />
            </div>

            <button
              type="submit"
              className="flex min-h-[56px] items-center justify-center gap-2 rounded-xl bg-[#f29f32] px-7 text-base font-bold text-[#10141a] transition-colors hover:bg-[#f7b04f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10141a] active:bg-[#e08f22]"
            >
              <Search size={18} aria-hidden="true" />
              Search bikes
            </button>
          </form>

          {/* Quick picks + host link */}
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-3">
            {QUICK_PICKS.map(({ label, query }) => (
              <Link
                key={label}
                to={`/consumer?search=${encodeURIComponent(query)}`}
                className="inline-flex min-h-[40px] items-center rounded-full border border-white/35 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {label}
              </Link>
            ))}

            <span className="mx-1 hidden h-5 w-px bg-white/30 sm:block" aria-hidden="true" />

            <Link
              to="/host"
              className="inline-flex min-h-[40px] items-center text-sm font-semibold text-white underline decoration-white/50 decoration-2 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Own a bike? List it for rent
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
