
import { useCallback, useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  ShieldCheck,
} from "lucide-react";

import {
  getStudentVerificationStatus,
  submitStudentVerification,
} from "../../services/api";

import { useAuth } from "../../context/AuthContext";

const initialForm = {
  fullName: "",
  dateOfBirth: "",
  documentType: "student_id",
};

export default function StudentVerification() {
  const { user, updateUser } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    ...initialForm,
    fullName: user?.name || "",
  });

  const [document, setDocument] = useState(null);
  const [status, setStatus] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Preserve the page from which the user started verification.
  const returnPath =
    location.state?.from?.pathname || "/consumer";

  // Load current student verification status.
  const loadStatus = useCallback(async () => {
    try {
      const result = await getStudentVerificationStatus();

      setStatus(result);

      if (result.status === "verified") {
        updateUser({
          studentVerificationStatus: "verified",
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load verification status."
      );
    } finally {
      setLoading(false);
    }
  }, [updateUser]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  // Handle input changes.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle document selection.
  const handleDocumentChange = (event) => {
    const selectedFile = event.target.files?.[0] || null;

    setDocument(selectedFile);
    setError("");
  };

  // Submit student verification.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!document) {
      setError(
        "Please upload your student identity document."
      );
      return;
    }

    if (document.size > 5 * 1024 * 1024) {
      setError(
        "Document size must be less than 5 MB."
      );
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(document.type)) {
      setError(
        "Only JPG, PNG and WEBP images are supported."
      );
      return;
    }

    if (!form.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!form.dateOfBirth) {
      setError("Please select your date of birth.");
      return;
    }

    const formData = new FormData();

    formData.append(
      "fullName",
      form.fullName.trim()
    );

    formData.append(
      "dateOfBirth",
      form.dateOfBirth
    );

    formData.append(
      "documentType",
      form.documentType
    );

    formData.append("document", document);

    setSubmitting(true);

    try {
      await submitStudentVerification(formData);

      updateUser({
        studentVerificationStatus: "pending",
      });

      setSuccess(
        "Your verification request has been submitted."
      );

      setDocument(null);

      await loadStatus();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your verification. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state.
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f4f0e8]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#d6d0c5] border-t-[#f29f32]" />
      </div>
    );
  }

  // Verified state.
  if (status?.status === "verified") {
    return (
      <main className="min-h-[75vh] bg-[#f4f0e8] px-5 py-20">
        <div className="mx-auto max-w-xl border border-[#ded9cf] bg-white p-8 text-center sm:p-12">
          <CheckCircle2
            size={48}
            className="mx-auto text-[#287a50]"
          />

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#94724a]">
            Student verification
          </p>

          <h1 className="mt-3 font-display text-3xl font-bold text-[#202522]">
            You're verified.
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#77736c]">
            Your student identity has been approved.
            You can now access student-only features
            on Ghumi-Go.
          </p>

          <button
            type="button"
            onClick={() => {
              navigate(returnPath, {
                replace: true,
              });
            }}
            className="mt-8 bg-[#f29f32] px-7 py-3 text-sm font-bold text-[#202522] transition hover:bg-[#ffad42]"
          >
            {returnPath === "/host"
              ? "Continue to owner application"
              : "Explore bikes"}
          </button>
        </div>
      </main>
    );
  }

  const isPending = [
    "pending",
    "under_review",
  ].includes(status?.status);

  return (
    <main className="min-h-[75vh] bg-[#f4f0e8] px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-3xl">

        {/* Back navigation */}
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#77736c] transition hover:text-[#202522]"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        {/* Page heading */}
        <div className="mb-9">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#a16b25]">
            Student verification
          </p>

          <h1 className="font-display text-4xl font-bold tracking-tight text-[#202522] sm:text-5xl">
            Verify your campus identity.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#77736c]">
            We verify student identities to keep
            Ghumi-Go a trusted campus-only community.
          </p>
        </div>

        {/* Pending verification */}
        {isPending ? (
          <section className="border border-[#ded9cf] bg-white p-7 sm:p-10">
            <Clock3
              size={38}
              className="text-[#b7791f]"
            />

            <h2 className="mt-5 font-display text-2xl font-bold text-[#202522]">
              Verification under review
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#77736c]">
              Your document has been submitted.
              Our team will review it before enabling
              student-only features.
            </p>

            <p className="mt-5 text-xs text-[#77736c]">
              Current status:{" "}
              <span className="font-bold capitalize text-[#b7791f]">
                {status.status.replace("_", " ")}
              </span>
            </p>

            {error && (
              <p className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="border border-[#ded9cf] bg-white p-6 sm:p-10"
          >
            {/* Security information */}
            <div className="mb-8 flex items-start gap-3 border-b border-[#e9e4da] pb-6">
              <ShieldCheck
                size={22}
                className="mt-0.5 shrink-0 text-[#657568]"
              />

              <div>
                <h2 className="text-sm font-bold text-[#202522]">
                  Your information is handled securely
                </h2>

                <p className="mt-1 text-xs leading-6 text-[#77736c]">
                  Verification documents are uploaded
                  privately for administrative review.
                </p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">

              {/* Full name */}
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-xs font-bold text-[#202522]">
                  Full name as on document
                </span>

                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="Enter your full name"
                  className="w-full border border-[#ded9cf] bg-[#faf9f6] px-4 py-3 text-sm outline-none transition focus:border-[#f29f32]"
                />
              </label>

              {/* Date of birth */}
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-[#202522]">
                  Date of birth
                </span>

                <input
                  type="date"
                  name="dateOfBirth"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  max={new Date().toISOString().slice(0, 10)}
                  required
                  className="w-full border border-[#ded9cf] bg-[#faf9f6] px-4 py-3 text-sm outline-none focus:border-[#f29f32]"
                />
              </label>

              {/* Document type */}
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-[#202522]">
                  Identity document
                </span>

                <select
                  name="documentType"
                  value={form.documentType}
                  onChange={handleChange}
                  className="w-full border border-[#ded9cf] bg-[#faf9f6] px-4 py-3 text-sm outline-none focus:border-[#f29f32]"
                >
                  <option value="student_id">
                    College student ID
                  </option>

                  <option value="masked_aadhaar">
                    Masked Aadhaar
                  </option>

                  <option value="government_id">
                    Government ID
                  </option>
                </select>
              </label>

              {/* Document upload */}
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-xs font-bold text-[#202522]">
                  Upload document
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleDocumentChange}
                  required
                  className="w-full border border-dashed border-[#c9c2b6] bg-[#faf9f6] p-4 text-sm file:mr-4 file:border-0 file:bg-[#202522] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
                />

                <span className="mt-2 block text-[11px] text-[#89847b]">
                  JPG, PNG or WEBP. Maximum size: 5 MB.
                </span>

                {document && (
                  <span className="mt-2 block text-xs font-semibold text-[#657568]">
                    Selected: {document.name}
                  </span>
                )}
              </label>
            </div>

            {/* Error message */}
            {error && (
              <p
                role="alert"
                className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {/* Success message */}
            {success && (
              <p
                role="status"
                className="mt-6 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
              >
                {success}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-8 w-full bg-[#f29f32] px-6 py-4 text-sm font-extrabold text-[#202522] transition hover:bg-[#ffad42] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Submitting verification..."
                : "Submit for verification"}
            </button>
          </form>
        )}

        <p className="mt-5 text-xs leading-6 text-[#89847b]">
          Only submit documents that belong to you.
          Never upload someone else's identity document.
        </p>
      </div>
    </main>
  );
}
