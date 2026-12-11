
import {
  NavLink,
  Outlet,
  Link,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Bike,
  CalendarDays,
  Flag,
  Scale,
  ScrollText,
  ArrowLeft,
  Menu,
  X,
} from "lucide-react";

import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  {
    to: "/admin/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/admin/verifications",
    label: "Verifications",
    icon: ShieldCheck,
  },
  {
    to: "/admin/bikes",
    label: "Bike approvals",
    icon: Bike,
  },
  {
    to: "/admin/users",
    label: "Users",
    icon: Users,
  },
  {
    to: "/admin/rentals",
    label: "All rentals",
    icon: CalendarDays,
  },
  {
    to: "/admin/reports",
    label: "Reports",
    icon: Flag,
  },
  {
    to: "/admin/disputes",
    label: "Disputes",
    icon: Scale,
  },
  {
    to: "/admin/audit-logs",
    label: "Audit trail",
    icon: ScrollText,
  },
];

function AdminSidebar({
  user,
  mobileOpen,
  setMobileOpen,
}) {
  return (
    <>
      {/* Brand */}
      <div className="border-b border-white/10 px-6 py-6">
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-3"
        >
          <span className="grid h-10 w-10 place-items-center bg-[#f29f32] font-black text-[#202522]">
            G
          </span>

          <span>
            <span className="block font-display text-lg font-bold text-white">
              Ghumi-Go
            </span>

            <span className="block text-[9px] font-bold uppercase tracking-[.22em] text-[#e8b36b]">
              Control room
            </span>
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-5">
        <p className="px-3 pb-3 text-[9px] font-bold uppercase tracking-[.2em] text-white/35">
          Management
        </p>

        <nav className="space-y-1">
          {navItems.map(
            ({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-[#f29f32] text-[#202522]"
                      : "text-white/65 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon size={17} strokeWidth={1.8} />
                {label}
              </NavLink>
            )
          )}
        </nav>
      </div>

      {/* Admin profile */}
      <div className="shrink-0 border-t border-white/10 p-5">
        <div className="mb-4">
          <p className="truncate text-sm font-bold text-white">
            {user?.name || "Administrator"}
          </p>

          <p className="truncate text-[11px] text-white/45">
            {user?.email}
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#e8b36b] transition hover:text-white"
        >
          <ArrowLeft size={14} />
          Back to website
        </Link>
      </div>
    </>
  );
}

export default function AdminShell() {
  const { user } = useAuth();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const activeTitle =
    navItems.find((item) =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to)
    )?.label || "Admin";

  return (
    <div className="flex min-h-screen w-full bg-[#f4f0e8]">

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col bg-[#202522] lg:flex">
        <AdminSidebar
          user={user}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">

          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/55"
          />

          <aside className="relative flex h-full w-[min(290px,85vw)] flex-col bg-[#202522] shadow-2xl">

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-4 z-10 text-white/70 hover:text-white"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>

            <AdminSidebar
              user={user}
              mobileOpen={mobileOpen}
              setMobileOpen={setMobileOpen}
            />

          </aside>
        </div>
      )}

      {/* Main admin area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-[248px]">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between border-b border-[#ded9cf] bg-[#f4f0e8]/95 px-5 backdrop-blur sm:px-8">

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid h-9 w-9 place-items-center border border-[#d8d2c8] bg-white lg:hidden"
              aria-label="Open admin navigation"
            >
              <Menu size={18} />
            </button>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#94724a]">
                Ghumi-Go / Admin
              </p>

              <h1 className="font-display text-lg font-bold text-[#202522]">
                {activeTitle}
              </h1>
            </div>

          </div>

          <span className="hidden items-center gap-2 border border-[#d8d2c8] bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#526451] sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#6c956f]" />
            Admin access
          </span>

        </header>

        {/* Page content */}
        <main className="w-full flex-1 px-4 py-7 sm:px-8 sm:py-9">

          <div className="mx-auto w-full max-w-[1400px]">
            <Outlet />
          </div>

        </main>

      </div>
    </div>
  );
}
