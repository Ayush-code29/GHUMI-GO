import {
  ShieldCheck,
  Users,
  Compass,
  Wallet,
} from "lucide-react";

const benefits = [
  {
    number: "01",
    icon: ShieldCheck,
    title: "A community you can trust",
    description:
      "Student-focused verification helps build a more accountable campus rental community.",
  },
  {
    number: "02",
    icon: Users,
    title: "Made for students",
    description:
      "Connect with bike owners from your campus and make local mobility more accessible.",
  },
  {
    number: "03",
    icon: Compass,
    title: "Freedom to explore",
    description:
      "Discover new places, plan your weekends and make more of your time outside class.",
  },
  {
    number: "04",
    icon: Wallet,
    title: "Clear rental details",
    description:
      "Understand the daily price and security deposit before you make a rental request.",
  },
];

export default function WhyGhumiGo() {
  return (
    <section id="why-ghumi-go" className="bg-[#eae6dd] py-24 sm:py-32">
      <div className="site-container">
        <div className="mx-auto mb-16 max-w-[650px] text-center">
          <p className="section-eyebrow justify-center">
            More than a motorcycle
          </p>

          <h2 className="mt-5 font-display text-[clamp(2.8rem,5vw,4.6rem)] leading-[1.04] tracking-[-1.5px]">
            Made for the way
            <br />
            <span className="italic text-sage">you move.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-[440px] text-[13px] leading-7 text-charcoal/55">
            Campus life moves fast. Ghumi-Go gives you a simpler way to
            discover local rides and connect with your student community.
          </p>
        </div>

        <div className="grid gap-px bg-charcoal/10 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.number}
                className="group min-h-[270px] bg-[#eae6dd] p-7 transition-colors duration-300 hover:bg-ivory sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-[2px] text-charcoal/35">
                    {benefit.number}
                  </span>

                  <Icon
                    size={22}
                    strokeWidth={1.4}
                    className="text-sage transition-transform duration-300 group-hover:-translate-y-1"
                  />
                </div>

                <h3 className="mt-12 font-display text-[25px] leading-tight">
                  {benefit.title}
                </h3>

                <p className="mt-4 text-[12px] leading-7 text-charcoal/55">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}