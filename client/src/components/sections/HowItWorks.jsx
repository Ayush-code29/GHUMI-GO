
import {
  CalendarDays,
  Search,
  ArrowRight,
  Bike,
} from "lucide-react";

const steps = [
  {
    number: "1",
    icon: Search,
    title: "Find a Ride",
    description: "Browse available bikes near you.",
  },
  {
    number: "2",
    icon: CalendarDays,
    title: "Connect & Confirm",
    description: "Discuss your plan and send a rental request.",
  },
  {
    number: "3",
    icon: Bike,
    title: "Ride & Explore",
    description: "Complete the handover and hit the road.",
  },
];

const image =
  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=2200&q=85";

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-[#d8d0c4]"
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${image})` }}
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#f0e5d8]/95 via-[#f0e5d8]/80 to-[#f0e5d8]/15" />

      <div className="site-container relative z-10 py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.5fr] lg:items-center">

          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[1.5px] text-[#786b5c]">
              HOW IT WORKS
            </p>

            <h2 className="max-w-[400px] font-display text-[clamp(2.7rem,5vw,4rem)] leading-[0.98] tracking-[-1.5px]">
              Get on the road
              <br />
              in 3 simple steps
            </h2>

            <a
              href="#bikes"
              className="mt-7 inline-flex items-center gap-2 text-xs font-bold"
            >
              Learn More
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 sm:gap-5">
            {steps.map(({ number, icon: Icon, title, description }) => (
              <article key={number} className="max-w-[220px]">
                <span className="mb-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#202522] text-xs font-bold text-white">
                  {number}
                </span>

                <Icon
                  size={31}
                  strokeWidth={1.4}
                  className="mb-5 text-[#202522]"
                />

                <h3 className="font-display text-[24px] leading-tight">
                  {title}
                </h3>

                <p className="mt-2 text-[11px] leading-6 text-[#4f4a43]">
                  {description}
                </p>
              </article>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
