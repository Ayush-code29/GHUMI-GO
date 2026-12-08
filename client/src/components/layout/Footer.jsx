
const links = [
  { label: "Explore Bikes", href: "#bikes" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Why Ghumi-Go", href: "#why-ghumi-go" },
];

export default function Footer() {
  return (
    <footer className="bg-[#171d19] text-[#f4f0e8]">
      <div className="site-container flex flex-col gap-8 py-8 sm:flex-row sm:items-center sm:justify-between">

        {/* Brand */}
        <a
          href="#top"
          className="font-display text-[25px] tracking-tight"
        >
          GHUMI-GO
        </a>

        {/* Navigation */}
        <nav className="flex flex-wrap gap-x-8 gap-y-3">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[10px] font-semibold text-white/70 transition hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Social links */}
        <div className="flex items-center gap-5 text-[11px] font-semibold text-white/70">
          <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-white">
            Instagram
          </a>

          <a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-white">
            YouTube
          </a>

          <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white">
            LinkedIn
          </a>
        </div>

      </div>

      <div className="border-t border-white/10">
        <div className="site-container flex flex-col justify-between gap-2 py-4 text-[9px] text-white/40 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Ghumi-Go. All rights reserved.
          </p>

          <p>Your campus. Your ride. Your freedom.</p>
        </div>
      </div>
    </footer>
  );
}
