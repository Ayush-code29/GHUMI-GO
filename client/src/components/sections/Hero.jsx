
import { ArrowUpRight, Play } from "lucide-react";

const heroImage =
  "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=2400&q=90";

export default function Hero() {
  return (
    <section className="relative flex min-h-[680px] items-end overflow-hidden bg-charcoal text-white sm:min-h-[720px] lg:min-h-[min(760px,82vh)] lg:items-center">

      <div
        className="absolute inset-0 bg-cover bg-[center_58%]"
        style={{ backgroundImage: `url(${heroImage})` }}
      />

      <div className="hero-shade absolute inset-0" />

      <div className="site-container relative z-10 w-full pb-16 pt-36 sm:pb-20 lg:pb-10 lg:pt-28">
        <div className="max-w-[650px]">

          <p className="mb-6 text-[10px] font-bold uppercase tracking-[3px] text-[#e3cbb1] sm:text-xs">
            Campus mobility, reimagined
          </p>

          <h1 className="font-display text-[clamp(3.5rem,7.5vw,7.2rem)] leading-[0.91] tracking-[-2.5px]">
            Your campus.
            <br />
            Your ride.
            <br />
            <span className="italic text-[#e8d2bd]">
              Your freedom.
            </span>
          </h1>

          <p className="mt-7 max-w-[390px] text-sm leading-7 text-white/80 sm:text-base">
            Find a ride. Meet fellow students.
            <br className="hidden sm:block" />
            Explore beyond your usual routes.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-5">

            <a
              href="#bikes"
              className="inline-flex items-center gap-3 rounded-full bg-[#f4e8d9] px-7 py-4 text-xs font-extrabold text-[#202522] transition hover:-translate-y-0.5 hover:bg-white"
            >
              Explore Bikes
              <ArrowUpRight size={16} />
            </a>

            <a
              href="#how-it-works"
              className="group inline-flex items-center gap-3 text-xs font-semibold text-white transition hover:text-[#e8d2bd]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/65 transition group-hover:border-[#e8d2bd] group-hover:bg-white/10">
                <Play size={14} fill="currentColor" />
              </span>

              How It Works
            </a>

          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/35 to-transparent" />
    </section>
  );
}
