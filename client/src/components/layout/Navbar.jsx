import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

const navLinks = [
  { label: "Explore bikes", href: "#bikes" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Why Ghumi-Go", href: "#why-ghumi-go" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-50 border-b border-charcoal/10 bg-ivory">
      <nav className="site-container flex h-[82px] items-center justify-between">
        <a href="#" className="group flex flex-col leading-none">
          <span className="font-sans text-[23px] font-extrabold tracking-[-1.5px]">
            GHUMI<span className="text-sage">-GO</span>
          </span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[2.7px] text-charcoal/45">
            Campus mobility
          </span>
        </a>

        <div className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[13px] font-semibold text-charcoal/65 transition-colors hover:text-sage"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <a
            href="#login"
            className="text-[13px] font-bold text-charcoal transition-colors hover:text-sage"
          >
            Log in
          </a>

          <a
            href="#bikes"
            className="group inline-flex items-center gap-3 bg-charcoal px-5 py-3 text-[12px] font-bold text-white transition-colors hover:bg-sage"
          >
            Find your ride
            <ArrowUpRight
              size={15}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 items-center justify-center border border-charcoal/15 md:hidden"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="absolute left-0 top-full w-full border-b border-charcoal/10 bg-ivory px-6 py-7 shadow-lg md:hidden">
          <div className="flex flex-col gap-6">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-semibold text-charcoal"
              >
                {link.label}
              </a>
            ))}

            <a
              href="#login"
              onClick={() => setMenuOpen(false)}
              className="border-t border-charcoal/10 pt-5 text-sm font-bold"
            >
              Log in
            </a>

            <a
              href="#bikes"
              onClick={() => setMenuOpen(false)}
              className="bg-charcoal px-5 py-4 text-center text-sm font-bold text-white"
            >
              Find your ride
            </a>
          </div>
        </div>
      )}
    </header>
  );
}