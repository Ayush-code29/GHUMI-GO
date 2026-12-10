
import { useCallback, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Bike, ShieldCheck } from "lucide-react";

import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import { useAuth } from "../../context/AuthContext";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";

  const { user, loading, login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSuccess = useCallback(
    async (credential) => {
      setSubmitting(true);
      setError("");

      try {
        const loggedInUser = await login(credential);

        const requestedPath = location.state?.from?.pathname;

        if (requestedPath) {
          navigate(requestedPath, { replace: true });
        } else if (
          loggedInUser.studentVerificationStatus !== "verified"
        ) {
          navigate("/verify-student", { replace: true });
        } else {
          navigate("/consumer", { replace: true });
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to authenticate with Google. Please try again."
        );
      } finally {
        setSubmitting(false);
      }
    },
    [login, location.state, navigate]
  );

  const handleGoogleError = useCallback((message) => {
    setError(message);
    setSubmitting(false);
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f0e8]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d6d0c5] border-t-[#f29f32]" />
      </div>
    );
  }

  if (user) {
    return (
      <Navigate
        to={
          user.studentVerificationStatus === "verified"
            ? "/consumer"
            : "/verify-student"
        }
        replace
      />
    );
  }

  return (
    <main className="grid min-h-screen bg-[#f4f0e8] lg:grid-cols-2">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#202522] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex w-fit items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f29f32] text-[#202522]">
            <Bike size={24} />
          </span>

          <span>
            <span className="block text-xl font-black">Ghumi-Go</span>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f29f32]">
              Campus Rides
            </span>
          </span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-[#f29f32]">
            Your campus. Your ride. Your freedom.
          </p>

          <h1 className="font-display text-6xl font-bold leading-[1.02] tracking-tight">
            The campus is yours to explore.
          </h1>

          <p className="mt-6 max-w-md text-sm leading-7 text-white/55">
            Discover bikes from fellow students, connect with campus
            owners and make every ride a little easier.
          </p>
        </div>

        <p className="text-xs text-white/35">
          A student-first mobility community.
        </p>

        <div className="pointer-events-none absolute -bottom-32 -right-20 h-[420px] w-[420px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-20 -right-8 h-[300px] w-[300px] rounded-full border border-white/10" />
      </section>

      <section className="flex min-h-screen flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <Link
          to="/"
          className="mb-12 flex w-fit items-center gap-2 text-sm font-semibold text-[#77736c] transition hover:text-[#202522]"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl bg-[#202522] text-[#f29f32] lg:hidden">
            <Bike size={25} />
          </div>

          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#a16b25]">
            {isRegister ? "Join the community" : "Welcome back"}
          </p>

          <h2 className="font-display text-4xl font-bold tracking-tight text-[#202522] sm:text-5xl">
            {isRegister ? "Create your account." : "Sign in to Ghumi-Go."}
          </h2>

          <p className="mt-4 text-sm leading-7 text-[#77736c]">
            {isRegister
              ? "Use your Google account to get started. Student verification is completed separately."
              : "Continue with Google to access your Ghumi-Go account."}
          </p>

          <div className="mt-9 border border-[#ded9cf] bg-white p-6 sm:p-8">
            <GoogleSignInButton
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              disabled={submitting}
            />

            {submitting && (
              <p className="mt-4 text-center text-xs text-[#77736c]">
                Signing you in...
              </p>
            )}

            {error && (
              <p className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="my-6 border-t border-[#e9e4da]" />

            <div className="flex items-start gap-3">
              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-[#657568]"
              />

              <p className="text-xs leading-6 text-[#77736c]">
                Your Google identity is used for sign-in. Access to
                student-only features requires a separate student ID
                verification.
              </p>
            </div>
          </div>

          <p className="mt-7 text-center text-sm text-[#77736c]">
            {isRegister
              ? "Already have an account?"
              : "New to Ghumi-Go?"}{" "}
            <Link
              to={isRegister ? "/login" : "/register"}
              className="font-bold text-[#202522] underline decoration-[#f29f32] underline-offset-4"
            >
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
