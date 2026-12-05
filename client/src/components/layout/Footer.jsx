
import { ArrowUpRight, Mail } from "lucide-react";

const footerLinks = {
  Explore: [
    { label: "Explore bikes", href: "#bikes" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Why Ghumi-Go", href: "#why-ghumi-go" },
  ],
  Account: [
    { label: "Log in", href: "#login" },
    { label: "Become an owner", href: "#become-owner" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-charcoal text-white">
      <div className="site-container py-16 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <a
              href="/"
              className="font-display text-3xl tracking-tight"
            >
              ghumi<span className="text-sand">.</span>go
            </a>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
              Your campus. Your ride. Your freedom.
              Discover rides, connect with students and
              explore your campus on your own terms.
            </p>

            <a
              href="mailto:hello@ghumigo.in"
              className="mt-7 inline-flex items-center gap-3 text-sm text-white/80 transition hover:text-sand"
            >
              <Mail size={17} strokeWidth={1.7} />
              hello@ghumigo.in
              <ArrowUpRight size={15} />
            </a>
          </div>

          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-sand">
                {heading}
              </h3>

              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-white/60 transition hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/10 pt-7 text-xs text-white/40 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Ghumi-Go. All rights reserved.
          </p>

          <p>Made for campus explorers.</p>
        </div>
      </div>
    </footer>
  );
}
