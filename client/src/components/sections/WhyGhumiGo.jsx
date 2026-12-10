
import {
  ArrowUpRight,
  GraduationCap,
  Handshake,
  MapPinned,
  Wallet,
} from "lucide-react";

const benefits = [
  {
    number: "01",
    icon: GraduationCap,
    title: "Built around campus life",
    description:
      "A focused rental community for students who want convenient mobility around their college.",
  },
  {
    number: "02",
    icon: Handshake,
    title: "Connect with fellow students",
    description:
      "Discover bikes listed by other students and communicate directly with the owner before requesting a rental.",
  },
  {
    number: "03",
    icon: Wallet,
    title: "Know the rental details",
    description:
      "See the listed daily price and security deposit before you decide to send a rental request.",
  },
  {
    number: "04",
    icon: MapPinned,
    title: "Keep it close to campus",
    description:
      "Find listings with campus and pickup-area information so you can plan your handover more easily.",
  },
];

export default function WhyGhumiGo() {
  return (
    <section className="bg-[#f4f0e8] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[2.5px] text-[#9a7952]">
              The Ghumi-Go difference
            </p>

            <h2 className="max-w-lg font-display text-[clamp(2.8rem,5vw,4.7rem)] leading-[0.98] tracking-[-2px] text-[#202522]">
              Campus life
              <br />
              deserves its
              <br />
              <span className="italic text-[#b17b3e]">own ride.</span>
            </h2>
          </div>

          <p className="max-w-lg text-sm leading-8 text-[#77736b] lg:justify-self-end">
            Ghumi-Go is designed around the way students actually move.
            Instead of searching far beyond campus, discover local listings
            and connect with people in your student community.
          </p>
        </div>

        <div className="mt-14 grid border-l border-t border-[#d9d3c8] sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ number, icon: Icon, title, description }) => (
            <article
              key={number}
              className="group min-h-[270px] border-b border-r border-[#d9d3c8] p-6 transition-colors duration-300 hover:bg-white sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[2px] text-[#aaa194]">
                  {number}
                </span>

                <Icon
                  size={22}
                  strokeWidth={1.5}
                  className="text-[#b17b3e] transition-transform duration-300 group-hover:-translate-y-1"
                />
              </div>

              <h3 className="mt-12 max-w-[210px] font-display text-[24px] leading-tight text-[#202522]">
                {title}
              </h3>

              <p className="mt-4 text-[12px] leading-7 text-[#77736b]">
                {description}
              </p>
            </article>
          ))}
        </div>

        <a
          href="#how-it-works"
          className="mt-8 inline-flex items-center gap-2 text-xs font-bold text-[#202522] transition hover:text-[#b17b3e]"
        >
          See how it works
          <ArrowUpRight size={15} />
        </a>
      </div>
    </section>
  );
}
