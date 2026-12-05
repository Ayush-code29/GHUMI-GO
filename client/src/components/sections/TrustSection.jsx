import { ArrowUpRight, Check, ShieldCheck } from "lucide-react";

const trustPoints = [
  "Student identity verification",
  "Owner verification process",
  "Transparent rental details",
  "Documented vehicle handover",
];

export default function TrustSection() {
  return (
    <section className="bg-ivory py-24 sm:py-32">
      <div className="site-container">
        <div className="grid overflow-hidden bg-charcoal lg:grid-cols-2">
          <div className="relative flex min-h-[430px] flex-col justify-between overflow-hidden p-8 text-white sm:p-12 lg:p-14">
            <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full border border-white/10" />
            <div className="absolute -right-5 -top-5 h-52 w-52 rounded-full border border-white/10" />

            <div className="relative z-10 flex h-14 w-14 items-center justify-center border border-white/20">
              <ShieldCheck size={27} strokeWidth={1.3} />
            </div>

            <div className="relative z-10 mt-20">
              <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#b9a58a]">
                Trust comes first
              </p>

              <h2 className="mt-5 max-w-[470px] font-display text-[clamp(2.8rem,5vw,4.5rem)] leading-[1.02]">
                Good rides start
                <br />
                with <span className="italic text-[#b9a58a]">trust.</span>
              </h2>

              <p className="mt-6 max-w-[390px] text-[13px] leading-7 text-white/55">
                A campus-focused platform built around verified students,
                responsible ownership and clearer rental journeys.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center bg-[#f8f6f0] p-8 sm:p-12 lg:p-14">
            <p className="section-eyebrow">A better rental experience</p>

            <h3 className="mt-5 font-display text-[34px] leading-tight sm:text-[40px]">
              Confidence at
              <br />
              every step.
            </h3>

            <div className="mt-9">
              {trustPoints.map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-4 border-b border-charcoal/10 py-4"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#e7e9e1] text-sage">
                    <Check size={15} />
                  </span>

                  <span className="text-[12px] font-semibold text-charcoal/75">
                    {point}
                  </span>
                </div>
              ))}
            </div>

            <a
              href="#how-it-works"
              className="mt-9 inline-flex items-center gap-3 self-start border-b border-charcoal/30 pb-2 text-[11px] font-bold uppercase tracking-[1px] transition-colors hover:border-sage hover:text-sage"
            >
              Discover how it works
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}