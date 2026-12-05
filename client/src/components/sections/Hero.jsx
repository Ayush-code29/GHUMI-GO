import { ArrowDown, ArrowUpRight, MoveHorizontal } from "lucide-react";
import MotorcycleScene from "../3d/MotorcycleScene";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-ivory">
      <div className="site-container relative">
        <div className="grid min-h-[650px] items-center gap-2 py-14 lg:min-h-[690px] lg:grid-cols-[0.85fr_1.15fr] lg:py-10">
          <div className="relative z-10 order-2 max-w-[570px] lg:order-1">
            <div className="mb-8 flex items-center gap-3">
              <span className="h-px w-10 bg-sage" />
              <span className="text-[10px] font-bold uppercase tracking-[3px] text-sage">
                Your campus mobility partner
              </span>
            </div>

            <h1 className="font-display text-[clamp(3.5rem,7vw,6.7rem)] leading-[0.96] tracking-[-3px] text-charcoal">
              Your campus.
              <br />
              <span className="italic text-sage">Your ride.</span>
              <br />
              Your freedom.
            </h1>

            <p className="mt-8 max-w-[410px] text-[14px] leading-[1.9] text-charcoal/60 sm:text-[15px]">
              Discover a better way to move around campus. Find a ride,
              connect with verified student owners, and make every journey
              your own.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#bikes"
                className="group inline-flex items-center gap-5 bg-charcoal px-6 py-[17px] text-[12px] font-bold text-white transition-all duration-300 hover:bg-sage"
              >
                Explore bikes
                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </a>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 border-b border-charcoal/30 py-3 text-[12px] font-bold text-charcoal transition-colors hover:border-sage hover:text-sage"
              >
                How it works
                <ArrowDown size={14} />
              </a>
            </div>

            <div className="mt-14 flex items-center gap-4 border-t border-charcoal/10 pt-6">
              <div className="flex -space-x-2">
                <div className="h-8 w-8 rounded-full border-2 border-ivory bg-[#b9a58a]" />
                <div className="h-8 w-8 rounded-full border-2 border-ivory bg-[#657568]" />
                <div className="h-8 w-8 rounded-full border-2 border-ivory bg-[#8b9186]" />
              </div>

              <p className="text-[11px] leading-5 text-charcoal/55">
                Built around your campus.
                <br />
                <span className="font-bold text-charcoal">
                  Driven by your community.
                </span>
              </p>
            </div>
          </div>

          <div className="relative order-1 flex min-w-0 items-center justify-center lg:order-2">
            <div className="pointer-events-none absolute right-0 top-[8%] h-[70%] w-[85%] rounded-full bg-[#e8e2d7] blur-[65px]" />

            <div className="relative z-10 w-full">
              <div className="absolute right-1 top-4 z-20 hidden items-center gap-2 text-[9px] font-bold uppercase tracking-[2px] text-charcoal/40 sm:flex">
                <MoveHorizontal size={13} />
                Drag to explore
              </div>

              <MotorcycleScene />

              <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] font-semibold uppercase tracking-[3px] text-charcoal/35">
                Made for the journey
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-8 right-0 hidden h-28 w-28 items-center justify-center rounded-full border border-charcoal/15 lg:flex">
              <div className="text-center">
                <span className="block font-display text-3xl italic text-sage">
                  360°
                </span>
                <span className="mt-1 block text-[8px] font-bold uppercase tracking-[2px] text-charcoal/45">
                  Your view
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-charcoal/10 py-5">
          <span className="text-[9px] font-bold uppercase tracking-[2.5px] text-charcoal/40">
            Built for campus life
          </span>

          <span className="text-[9px] font-bold uppercase tracking-[2.5px] text-charcoal/40">
            Ride together. Go further.
          </span>
        </div>
      </div>
    </section>
  );
}