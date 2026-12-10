
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  FileCheck2,
  ShieldCheck,
  ClipboardCheck,
} from "lucide-react";

const trustPoints = [
  {
    icon: FileCheck2,
    title: "Student identity verification",
    description:
      "Students can submit their documents for verification before accessing protected rental features.",
  },
  {
    icon: ShieldCheck,
    title: "Owner and bike approval",
    description:
      "Owner applications and bike documents go through an approval process before listings become available.",
  },
  {
    icon: ClipboardCheck,
    title: "Rental condition records",
    description:
      "Handover and return inspections can be recorded as part of the rental workflow.",
  },
];

export default function TrustSection() {
  return (
    <section className="bg-[#e9e4da] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid overflow-hidden bg-[#171714] lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative flex min-h-[440px] flex-col justify-between overflow-hidden p-8 text-white sm:p-12 lg:p-14">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-20 h-80 w-80 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -right-8 top-12 h-56 w-56 rounded-full border border-white/10"
            />

            <div className="relative z-10 flex h-14 w-14 items-center justify-center border border-[#f29f32]/50 text-[#f29f32]">
              <ShieldCheck size={27} strokeWidth={1.3} />
            </div>

            <div className="relative z-10 mt-20">
              <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#f29f32]">
                Trust is part of the journey
              </p>

              <h2 className="mt-5 max-w-[460px] font-display text-[clamp(2.8rem,5vw,4.5rem)] leading-[1.02]">
                Ride with
                <br />
                more <span className="italic text-[#f29f32]">confidence.</span>
              </h2>

              <p className="mt-6 max-w-[390px] text-[13px] leading-7 text-white/50">
                From student verification to bike approval and rental
                inspections, the platform is built to support a more
                accountable campus rental experience.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center bg-[#f8f6f0] p-8 sm:p-12 lg:p-14">
            <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#9a7952]">
              Designed with responsibility
            </p>

            <h3 className="mt-5 max-w-sm font-display text-[34px] leading-tight text-[#202522] sm:text-[40px]">
              A clearer process at every step.
            </h3>

            <div className="mt-8">
              {trustPoints.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="flex gap-4 border-b border-[#202522]/10 py-5 last:border-b-0"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#eee4d5] text-[#a87334]">
                    <Icon size={19} strokeWidth={1.5} />
                  </span>

                  <div>
                    <h4 className="text-[13px] font-extrabold text-[#202522]">
                      {title}
                    </h4>

                    <p className="mt-2 text-[11px] leading-6 text-[#77736b]">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/register"
              className="mt-7 inline-flex items-center gap-2 self-start border-b border-[#202522]/30 pb-2 text-[11px] font-bold uppercase tracking-[1px] text-[#202522] transition hover:border-[#b17b3e] hover:text-[#b17b3e]"
            >
              Join the campus community
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
