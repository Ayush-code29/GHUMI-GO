import { ArrowUpRight } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Find your ride",
    description:
      "Explore motorcycles listed by verified student owners around your campus.",
  },
  {
    number: "02",
    title: "Connect & confirm",
    description:
      "Get in touch with the owner, discuss the details and send your rental request.",
  },
  {
    number: "03",
    title: "Pick up & go",
    description:
      "Complete the handover inspection, collect your ride and enjoy the journey.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-ivory py-24 sm:py-32">
      <div className="site-container">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <div>
            <p className="section-eyebrow">Simple by design</p>

            <h2 className="mt-5 font-display text-[clamp(2.8rem,5vw,4.7rem)] leading-[1.02] tracking-[-1.5px]">
              Three steps.
              <br />
              <span className="italic text-sage">One good ride.</span>
            </h2>

            <p className="mt-7 max-w-[350px] text-[13px] leading-7 text-charcoal/55">
              Getting around campus should feel effortless. We make finding
              and renting a motorcycle simple, clear and community-driven.
            </p>

            <a
              href="#bikes"
              className="mt-8 inline-flex items-center gap-3 bg-charcoal px-6 py-4 text-[11px] font-bold text-white transition-colors hover:bg-sage"
            >
              Find your motorcycle
              <ArrowUpRight size={16} />
            </a>
          </div>

          <div>
            {steps.map((step, index) => (
              <div
                key={step.number}
                className={`grid grid-cols-[55px_1fr] gap-5 py-8 sm:grid-cols-[75px_1fr] sm:gap-8 ${
                  index !== 0 ? "border-t border-charcoal/15" : ""
                }`}
              >
                <span className="font-display text-[32px] italic text-sage sm:text-[42px]">
                  {step.number}
                </span>

                <div>
                  <h3 className="font-display text-[27px] text-charcoal sm:text-[32px]">
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-[410px] text-[12px] leading-7 text-charcoal/55 sm:text-[13px]">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}