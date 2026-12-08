
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

const navLinks = [
  { label: "Explore Bikes", href: "#bikes" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Why Ghumi-Go", href: "#why-ghumi-go" },
];

export default function Navbar() {
  const [isVisible, setIsVisible] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 40);

      // Hide navbar at the very top
      if (currentScrollY < 80) {
        setIsVisible(false);
        setIsMobileOpen(false);
      }
      // Scrolling down: show navbar
      else if (currentScrollY > lastScrollY) {
        setIsVisible(true);
        setIsMobileOpen(false);
      }
      // Scrolling up: hide navbar
      else if (currentScrollY < lastScrollY) {
        setIsVisible(false);
        setIsMobileOpen(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const headerStyle = isScrolled
    ? "bg-[#F4F0E8] text-[#202522] shadow-[0_2px_18px_rgba(32,37,34,0.08)]"
    : "bg-transparent text-white";

  const linkStyle = isScrolled
    ? "text-[#202522]/75 hover:text-[#202522]"
    : "text-white/85 hover:text-white";

  const closeMobileMenu = () => setIsMobileOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transform transition-all duration-300 ease-in-out ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "-translate-y-full opacity-0 pointer-events-none"
      } ${headerStyle}`}
    >
      <div className="site-container">
        <div className="flex h-[76px] items-center justify-between">

          {/* Brand */}
          <a
            href="#"
            onClick={closeMobileMenu}
            className="text-[25px] font-extrabold tracking-[-1.5px]"
          >
            GHUMI<span className="text-[#B9A58A]">-</span>GO
          </a>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-9 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className={`text-[13px] font-semibold transition-colors duration-200 ${linkStyle}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-6 md:flex">
            <a
              href="#login"
              className={`text-[13px] font-semibold transition-colors ${linkStyle}`}
            >
              Log in
            </a>

            <a
              href="#bikes"
              className={`group flex items-center gap-2 rounded-lg px-5 py-3 text-[13px] font-bold transition-all duration-200 ${
                isScrolled
                  ? "bg-[#202522] text-white hover:bg-[#39423C]"
                  : "bg-[#F4F0E8] text-[#202522] hover:bg-white"
              }`}
            >
              Find a ride
              <ArrowUpRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setIsMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center md:hidden"
            aria-label={isMobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileOpen}
          >
            {isMobileOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {isMobileOpen && (
        <div
          className={`border-t px-5 pb-6 pt-5 md:hidden ${
            isScrolled
              ? "border-[#DAD6CE] bg-[#F4F0E8]"
              : "border-white/15 bg-[#202522]"
          }`}
        >
          <nav className="flex flex-col">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={closeMobileMenu}
                className={`border-b py-4 text-sm font-semibold ${
                  isScrolled
                    ? "border-[#DAD6CE] text-[#202522]"
                    : "border-white/10 text-white"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-5 flex items-center justify-between">
            <a
              href="#login"
              onClick={closeMobileMenu}
              className="text-sm font-semibold"
            >
              Log in
            </a>

            <a
              href="#bikes"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 rounded-lg bg-[#F4F0E8] px-5 py-3 text-sm font-bold text-[#202522]"
            >
              Find a ride
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
