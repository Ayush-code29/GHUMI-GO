
import {
  GraduationCap,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";

const items = [
  { icon: GraduationCap, label: "Built for Students" },
  { icon: ShieldCheck, label: "Safety Comes First" },
  { icon: Users, label: "Connect with Peers" },
  { icon: Zap, label: "Ride Smart" },
];

export default function TrustStrip() {
  return (
    <section
      id="why-ghumi-go"
      className="bg-[#202522] text-[#f4f0e8]"
    >
      <div className="site-container grid grid-cols-2 divide-x divide-white/10 lg:grid-cols-4">

        {items.map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex min-h-[88px] items-center justify-center gap-3 px-3 py-5 sm:gap-4"
          >
            <Icon
              className="shrink-0 text-[#d9c1a7]"
              size={27}
              strokeWidth={1.35}
            />

            <span className="text-[10px] font-semibold tracking-wide text-white/85 sm:text-xs">
              {label}
            </span>
          </div>
        ))}

      </div>
    </section>
  );
}
