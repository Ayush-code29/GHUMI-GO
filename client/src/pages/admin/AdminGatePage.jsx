
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole, ShieldCheck } from "lucide-react";

import { unlockAdminGate } from "../../services/adminGateApi";
import { useAuth } from "../../context/AuthContext";

export default function AdminGatePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useAuth();

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await unlockAdminGate(password);
      setPassword("");

      if (user && user.role !== "admin") {
        setError(
          "Password accepted, but this Google account is not assigned the admin role. Sign out and use the authorized admin account."
        );
        return;
      }

      if (!user) {
        navigate("/login", {
          replace: true,
          state: {
            from: {
              pathname: "/admin_route/dashboard",
            },
          },
        });
        return;
      }

      navigate("/admin_route/dashboard", {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Incorrect password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#202522] px-5 py-16">
      <section className="w-full max-w-md border border-white/10 bg-[#f4f0e8] p-7 shadow-2xl sm:p-10">
        <div className="mx-auto grid h-14 w-14 place-items-center bg-[#f29f32] text-[#202522]">
          <LockKeyhole size={25} />
        </div>

        <p className="mt-7 text-center text-[10px] font-extrabold uppercase tracking-[.24em] text-[#94724a]">
          Ghumi-Go / Restricted access
        </p>

        <h1 className="mt-3 text-center font-display text-3xl font-bold text-[#202522]">
          Admin control room
        </h1>

        <p className="mt-3 text-center text-sm leading-6 text-[#77736c]">
          Enter the administrator access password to continue.
        </p>

        <form onSubmit={handleSubmit} className="mt-8">
          <label
            htmlFor="admin-panel-password"
            className="text-xs font-bold text-[#202522]"
          >
            Admin access password
          </label>

          <input
            id="admin-panel-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            className="mt-2 w-full border border-[#d8d2c8] bg-white px-4 py-3 text-sm outline-none focus:border-[#b7791f] focus:ring-2 focus:ring-[#f29f32]/20"
            placeholder="Enter access password"
          />

          {error && (
            <p
              role="alert"
              className="mt-4 border border-red-200 bg-red-50 px-3 py-3 text-xs leading-5 text-red-700"
            >
              {error}
            </p>
          )}

          <button
            disabled={submitting || !password}
            type="submit"
            className="mt-5 flex w-full items-center justify-center gap-2 bg-[#f29f32] px-5 py-3.5 text-sm font-extrabold text-[#202522] transition hover:bg-[#e58c1c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ShieldCheck size={17} />
            {submitting ? "Verifying..." : "Unlock admin panel"}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] leading-5 text-[#8b857b]">
          Authorized administrators only. Access is time-limited
          and protected by the server.
        </p>
      </section>
    </main>
  );
}
