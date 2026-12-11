import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Bike,
  ClipboardList,
  History,
  Plus,
} from "lucide-react";

const links = [
  { to: "/owner/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/owner/bikes", label: "My bike listings", icon: Bike },
  { to: "/owner/bookings", label: "Rental requests & history", icon: ClipboardList },
  { to: "/owner/rentals", label: "Payment & rental records", icon: History },
];

export default function OwnerShell({ title, eyebrow = "OWNER STUDIO", description, action, children }) {
  return (
    <main className="min-h-screen bg-[#f4f0e8] px-5 pb-20 pt-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#d8d2c8] pb-7 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-[#94724a]">{eyebrow}</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#202522] sm:text-4xl">{title}</h1>
            {description && <p className="mt-3 max-w-2xl text-sm leading-6 text-[#77736c]">{description}</p>}
          </div>
          {action}
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 border px-4 py-3 text-xs font-bold transition ${
                  isActive
                    ? "border-[#202522] bg-[#202522] text-white"
                    : "border-[#d8d2c8] bg-white text-[#55534e] hover:border-[#b9a58a]"
                }`
              }
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
          <Link to="/owner/bikes/new" className="inline-flex items-center gap-2 bg-[#f29f32] px-4 py-3 text-xs font-extrabold text-[#202522]">
            <Plus size={15} /> Add a bike
          </Link>
        </div>

        {children}
      </div>
    </main>
  );
}
