import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Bike,
  Menu,
  X,
  LogIn,
  UserPlus,
  LogOut,
  LayoutDashboard,
  UserCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const [isVisible, setIsVisible] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { user, loading, logout } = useAuth();

  const isAuthPage = ["/login", "/register"].includes(
    location.pathname
  );

  const dashboardPath =
    user?.role === "admin"
      ? "/admin_route/dashboard"
      : user?.role === "owner"
        ? "/owner/dashboard"
        : user?.studentVerificationStatus === "verified"
          ? "/dashboard"
          : "/verify-student";

  useEffect(() => {
    if (isAuthPage) return undefined;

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

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      closeMenu();
      setLoggingOut(false);
      navigate("/", { replace: true });
    }
  };

  const authActions = loading ? (
    <span className="px-4 py-2 text-xs text-white/50">
      Loading account...
    </span>
  ) : user ? (
    <>
      <Link
        to={dashboardPath}
        onClick={closeMenu}
        className="flex items-center gap-2 rounded-[9px] border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#f29f32] hover:bg-white/10"
      >
        <LayoutDashboard size={16} />
        Dashboard
      </Link>

      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="flex items-center gap-2 rounded-[9px] bg-[#f29f32] px-5 py-2.5 text-sm font-extrabold text-[#171714] transition hover:bg-[#ffad42] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogOut size={16} />
        {loggingOut ? "Logging out..." : "Logout"}
      </button>
    </>
  ) : (
    <>
      <Link
        to="/login"
        onClick={closeMenu}
        className="flex items-center gap-2 rounded-[9px] border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#f29f32] hover:bg-white/10"
      >
        <LogIn size={16} />
        Login
      </Link>

      <Link
        to="/register"
        onClick={closeMenu}
        className="flex items-center gap-2 rounded-[9px] bg-[#f29f32] px-5 py-2.5 text-sm font-extrabold text-[#171714] transition hover:bg-[#ffad42]"
      >
        <UserPlus size={16} />
        Register
      </Link>
    </>
  );

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#171714]/95 shadow-[0_10px_35px_rgba(0,0,0,0.15)] backdrop-blur-xl transition-all duration-300 ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "-translate-y-full pointer-events-none opacity-0"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8 lg:px-10">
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

          {authActions}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenu((value) => !value)}
          aria-label={mobileMenu ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenu}
          className="rounded-[9px] border border-white/15 bg-white/5 p-2.5 text-white transition hover:bg-white/10 sm:hidden"
        >
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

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

            {user && (
              <div className="mx-4 my-2 flex items-center gap-2 border-y border-white/10 py-3 text-xs text-white/65">
                <UserCircle size={17} />
                <span className="truncate">
                  {user.name || user.email}
                </span>
              </div>
            )}

            <div className="mt-2 flex flex-col gap-2">
              {authActions}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}


