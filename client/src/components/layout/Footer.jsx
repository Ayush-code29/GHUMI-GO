
import { Link, useLocation } from "react-router-dom";
import { Bike, ArrowUpRight } from "lucide-react";

export default function Footer() {
  const location = useLocation();

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/register";

  if (isAuthPage) return null;

  return (
    <footer className="bg-[#171714] px-5 py-12 text-white sm:px-8">

      <div className="mx-auto max-w-7xl">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div className="lg:col-span-2">

            <Link to="/" className="flex w-fit items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#f29f32]">
                <Bike size={22} className="text-[#171714]" />
              </div>

              <div>
                <h2 className="text-xl font-black">
                  Ghumi-Go
                </h2>

                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f3a43b]">
                  Campus Rides
                </p>
              </div>

            </Link>

            <p className="mt-5 max-w-md text-sm leading-7 text-white/45">
              A peer-to-peer bike rental platform built for college
              students. Find a ride, connect with fellow students and
              explore your campus on two wheels.
            </p>

            <p className="mt-5 text-xs font-semibold text-[#f3a43b]">
              Your campus. Your ride. Your freedom.
            </p>

          </div>

          {/* Platform */}
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Platform
            </h3>

            <div className="mt-5 space-y-4 text-sm text-white/50">

              <Link
                to="/consumer"
                className="block transition hover:text-[#f3a43b]"
              >
                Find Bikes
              </Link>

              <Link
                to="/host"
                className="block transition hover:text-[#f3a43b]"
              >
                List Your Bike
              </Link>

              <Link
                to="/register"
                className="block transition hover:text-[#f3a43b]"
              >
                Create Account
              </Link>

              <Link
                to="/login"
                className="block transition hover:text-[#f3a43b]"
              >
                Login
              </Link>

            </div>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Support
            </h3>

            <div className="mt-5 space-y-4 text-sm text-white/50">

              <a
                href="mailto:hello@ghumigo.in"
                className="block transition hover:text-[#f3a43b]"
              >
                Contact Support
              </a>

              <Link
                to="/"
                className="block transition hover:text-[#f3a43b]"
              >
                Safety Guidelines
              </Link>

              <Link
                to="/"
                className="block transition hover:text-[#f3a43b]"
              >
                Terms & Conditions
              </Link>

            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">

          <p className="text-[11px] text-white/35">
            © {new Date().getFullYear()} Ghumi-Go. All rights reserved.
          </p>

          <a
            href="#top"
            className="group flex w-fit items-center gap-2 text-xs font-semibold text-white/60 transition hover:text-[#f3a43b]"
          >
            Back to top

            <ArrowUpRight
              size={14}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>

        </div>

      </div>
    </footer>
  );
}
