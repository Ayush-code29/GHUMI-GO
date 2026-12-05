import { ArrowUpRight } from "lucide-react";

export default function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-[#dcded4] py-24 sm:py-32">
      <div className="pointer-events-none absolute -right-32 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full border border-charcoal/10" />
      <div className="pointer-events-none absolute -right-12 top-1/2 h-[340px] w-[340px] -translate-y-1/2 rounded-full border border-charcoal/10" />

      <div className="site-container relative z-10">
        <div className="max-w-[740px]">
          <p className="section-eyebrow">Your next journey awaits</p>

          <h2 className="mt-6 font-display text-[clamp(3.4rem,7vw,6.5rem)] leading-[0.98] tracking-[-2px]">
            The campus
            <br />
            is yours to
            <br />
            <span className="italic text-sage">explore.</span>
          </h2>

          <p className="mt-7 max-w-[390px] text-[13px] leading-7 text-charcoal/60">
            Find a ride that fits your plans. Connect with your campus
            community and take the longer way home.
          </p>

          <a
            href="#bikes"
            className="group mt-9 inline-flex items-center gap-7 bg-charcoal px-7 py-5 text-[12px] font-bold text-white transition-colors hover:bg-sage"
          >
            Explore available bikes

            <ArrowUpRight
              size={17}
              className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </a>
        </div>

        <div className="mt-20 flex flex-col justify-between gap-3 border-t border-charcoal/15 pt-5 sm:flex-row sm:items-center">
          <span className="text-[9px] font-bold uppercase tracking-[2.5px] text-charcoal/45">
            Your campus. Your ride. Your freedom.
          </span>

          <span className="text-[9px] font-bold uppercase tracking-[2.5px] text-charcoal/45">
            Move freely. Move responsibly.
          </span>
        </div>
      </div>
    </section>
  );
}