
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bike,
  CalendarCheck,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Bike,
    title: "Find your ride",
    description:
      "Browse approved bikes listed by students on your campus. Compare rental prices, deposits and bike details.",
    detail: "Explore available listings",
  },
  {
    number: "02",
    icon: MessageCircle,
    title: "Connect with the owner",
    description:
      "Complete student verification and use the available contact option to discuss the rental directly with the owner.",
    detail: "Connect with a verified owner",
  },
  {
    number: "03",
    icon: CalendarCheck,
    title: "Request & ride",
    description:
      "Submit your rental request on Ghumi-Go. Once the owner accepts, coordinate the handover and enjoy your ride.",
    detail: "Make a rental request",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-[#202522] py-20 text-white sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full border border-white/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-20 h-[340px] w-[340px] rounded-full border border-white/[0.06]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[2.5px] text-[#f29f32]">
              Simple from start to finish
            </p>

            <h2 className="max-w-lg font-display text-[clamp(2.8rem,5vw,4.7rem)] leading-[0.98] tracking-[-2px]">
              Three steps.
              <br />
              <span className="text-[#f29f32]">One good ride.</span>
            </h2>
          </div>

          <div className="max-w-lg lg:justify-self-end">
            <p className="text-sm leading-7 text-white/55">
              Renting on campus should feel straightforward. Ghumi-Go
              brings listings, student verification and rental requests
              together in one place.
            </p>

            <Link
              to="/consumer"
              className="mt-6 inline-flex items-center gap-2 border-b border-white/30 pb-2 text-xs font-bold text-white transition hover:border-[#f29f32] hover:text-[#f29f32]"
            >
              Find a bike
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-0 border-y border-white/10 md:grid-cols-3">
          {steps.map(({ number, icon: Icon, title, description, detail }, index) => (
            <article
              key={number}
              className={`group relative py-9 md:px-8 md:py-11 ${
                index !== 0 ? "border-t border-white/10 md:border-l md:border-t-0" : ""
              } ${index === 0 ? "md:pl-0" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-5xl font-bold tracking-[-2px] text-white/15 transition group-hover:text-[#f29f32]/70">
                  {number}
                </span>

                <div className="flex h-12 w-12 items-center justify-center border border-white/15 text-[#f29f32] transition group-hover:border-[#f29f32] group-hover:bg-[#f29f32] group-hover:text-[#171714]">
                  <Icon size={22} strokeWidth={1.5} />
                </div>
              </div>

              <h3 className="mt-10 font-display text-[27px] leading-tight">
                {title}
              </h3>

              <p className="mt-4 max-w-[310px] text-[12px] leading-7 text-white/50">
                {description}
              </p>

              <p className="mt-7 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[1.2px] text-[#f29f32]">
                <ShieldCheck size={14} />
                {detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
