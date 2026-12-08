
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bike, Menu, X, LogIn, UserPlus } from "lucide-react";

export default function Navbar() {
  const [isVisible, setIsVisible] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const location = useLocation();

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/register";

  useEffect(() => {
    if (isAuthPage) return;

    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 80) {
        setIsVisible(false);
        setMobileMenu(false);
      } else if (currentScrollY > lastScrollY + 3) {
        setIsVisible(true);
        setMobileMenu(false);
      } else if (currentScrollY < lastScrollY - 3) {
        setIsVisible(false);
        setMobileMenu(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isAuthPage]);

  useEffect(() => {
    setMobileMenu(false);
  }, [location.pathname]);

  if (isAuthPage) return null;

  const closeMenu = () => setMobileMenu(false);

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#171714]/95 shadow-[0_10px_35px_rgba(0,0,0,0.15)] backdrop-blur-xl transition-all duration-300 ease-in-out ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "-translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8 lg:px-10">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#f29f32]">
            <Bike size={23} className="text-[#171714]" />
          </div>

          <div>
            <h1 className="text-xl font-black tracking-tight text-white">
              Ghumi-Go
            </h1>

            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f3a43b]">
              Campus Rides
            </p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-3 sm:flex">

          <Link
            to="/consumer"
            className="px-3 py-2 text-sm font-semibold text-white/70 transition hover:text-white"
          >
            Find a Bike
          </Link>

          <Link
            to="/host"
            className="px-3 py-2 text-sm font-semibold text-white/70 transition hover:text-white"
          >
            List Your Bike
          </Link>

          <Link
            to="/login"
            className="flex items-center gap-2 rounded-[9px] border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#f29f32] hover:bg-white/10"
          >
            <LogIn size={16} />
            Login
          </Link>

          <Link
            to="/register"
            className="flex items-center gap-2 rounded-[9px] bg-[#f29f32] px-5 py-2.5 text-sm font-extrabold text-[#171714] transition hover:bg-[#ffad42]"
          >
            <UserPlus size={16} />
            Register
          </Link>

        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMobileMenu((previous) => !previous)}
          aria-label={mobileMenu ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenu}
          className="rounded-[9px] border border-white/15 bg-white/5 p-2.5 text-white transition hover:bg-white/10 sm:hidden"
        >
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>

      </div>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="border-t border-white/10 bg-[#171714] px-5 pb-5 pt-3 sm:hidden">

          <div className="flex flex-col gap-1">

            <Link
              to="/consumer"
              onClick={closeMenu}
              className="rounded-lg px-4 py-3 text-sm font-semibold text-white/85 hover:bg-white/5"
            >
              Find a Bike
            </Link>

            <Link
              to="/host"
              onClick={closeMenu}
              className="rounded-lg px-4 py-3 text-sm font-semibold text-white/85 hover:bg-white/5"
            >
              List Your Bike
            </Link>

            <Link
              to="/login"
              onClick={closeMenu}
              className="mt-2 flex items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-3 text-sm font-semibold text-white"
            >
              <LogIn size={16} />
              Login
            </Link>

            <Link
              to="/register"
              onClick={closeMenu}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#f29f32] px-4 py-3 text-sm font-extrabold text-[#171714]"
            >
              <UserPlus size={16} />
              Register
            </Link>

          </div>
        </div>
      )}
    </nav>
  );
}
