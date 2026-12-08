
import { ArrowUpRight } from "lucide-react";

const ctaImage =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2200&q=90";

export default function FinalCTA() {
  return (
    <section className="relative flex min-h-[430px] items-center overflow-hidden bg-[#202522] text-white sm:min-h-[500px]">

      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${ctaImage})` }}
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#111713]/90 via-[#111713]/60 to-[#111713]/10" />

      <div className="site-container relative z-10 py-20">
        <p className="mb-4 text-[10px] font-bold uppercase tracking-[2.5px] text-[#e2c8ad]">
          Your next adventure awaits
        </p>

        <h2 className="font-display text-[clamp(3.3rem,7vw,6rem)] leading-[0.95] tracking-[-2px]">
          Ready to Ride?
        </h2>

        <p className="mt-5 max-w-[360px] text-sm text-white/80">
          Your next adventure is just a click away.
        </p>

        <a
          href="#bikes"
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#f4e8d9] px-7 py-4 text-xs font-extrabold text-[#202522] transition hover:-translate-y-0.5 hover:bg-white"
        >
          Get Started
          <ArrowUpRight size={16} />
        </a>
      </div>

    </section>
  );
}
