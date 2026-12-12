
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bike,
  Clock3,
  FileText,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  getOwnerApplicationStatus,
  submitOwnerApplication,
  getOwnerApiError,
} from "../../services/ownerApi";

const initialForm = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "Bhopal",
  state: "Madhya Pradesh",
  pincode: "",
  documentType: "government_id",
};

const fieldClass =
  "mt-2 w-full border border-[#dcd6ca] bg-[#fbfaf7] px-4 py-3 text-sm text-[#202522] outline-none transition focus:border-[#bd8740] focus:ring-2 focus:ring-[#f29f32]/15";

export default function OwnerOnboardingPage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    ...initialForm,
    fullName: user?.name || "",
  });

  const [document, setDocument] = useState(null);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadApplication = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getOwnerApplicationStatus();
      setApplication(result);
    } catch (err) {
      setError(getOwnerApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (
      user?.role === "owner" &&
      user?.ownerVerificationStatus === "verified"
    ) {
      navigate("/owner/bikes/new", { replace: true });
      return;
    }

    if (user?.studentVerificationStatus !== "verified") {
      navigate("/verify-student", {
        replace: true,
        state: {
          from: { pathname: "/host" },
        },
      });
      return;
    }

    loadApplication();
  }, [
    user?.role,
    user?.ownerVerificationStatus,
    user?.studentVerificationStatus,
    navigate,
    loadApplication,
  ]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // Accepts a 10-digit Indian mobile number.
  // If the user pastes +91 or spaces, they are normalized.
  const handlePhoneChange = (event) => {
    let phone = event.target.value.replace(/\D/g, "");

    if (phone.startsWith("91") && phone.length === 12) {
      phone = phone.slice(2);
    }

    if (phone.startsWith("0") && phone.length === 11) {
      phone = phone.slice(1);
    }

    phone = phone.slice(0, 10);

    setForm((current) => ({
      ...current,
      phone,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!/^[6-9][0-9]{9}$/.test(form.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!document) {
      setError("Please upload your identity document.");
      return;
    }

    if (document.size > 5 * 1024 * 1024) {
      setError("Document size must not exceed 5 MB.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(document.type)) {
      setError("Only JPG, PNG or WEBP documents are supported.");
      return;
    }

    const payload = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      payload.append(key, value.trim());
    });

    payload.append("document", document);

    setSubmitting(true);

    try {
      const result = await submitOwnerApplication(payload);

      updateUser({
        ownerVerificationStatus: "pending",
      });

      setApplication({
        hasApplied: true,
        status: result.status || "pending",
        application: result,
      });

      setSuccess(
        "Your owner application has been submitted successfully. The team will review it shortly."
      );

      setDocument(null);
    } catch (err) {
      setError(getOwnerApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f4f0e8]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#d6d0c5] border-t-[#f29f32]" />
      </div>
    );
  }

  const status =
    application?.status ||
    application?.application?.status;

  const pending = ["pending", "under_review"].includes(status);
  const rejected = status === "rejected";

  if (application?.hasApplied && pending) {
    return (
      <main className="min-h-[75vh] bg-[#f4f0e8] px-5 pb-20 pt-32">
        <section className="mx-auto max-w-2xl border border-[#ded9cf] bg-white p-8 text-center sm:p-12">
          <Clock3
            size={46}
            className="mx-auto text-[#b7791f]"
          />

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[.22em] text-[#94724a]">
            Owner application
          </p>

          <h1 className="mt-3 font-display text-3xl font-bold text-[#202522]">
            Application under review
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#77736c]">
            Your documents have been submitted. Once an administrator
            approves your application, you will be able to list your bike.
          </p>

          <p className="mt-6 inline-flex bg-[#fff5e5] px-4 py-2 text-xs font-bold capitalize text-[#9a641e]">
            Status: {status.replaceAll("_", " ")}
          </p>

          <div>
            <Link
              to="/consumer"
              className="mt-8 inline-flex bg-[#202522] px-6 py-3 text-sm font-bold text-white"
            >
              Explore bikes
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[75vh] bg-[#f4f0e8] px-5 pb-20 pt-32 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="mb-7 inline-flex text-sm font-semibold text-[#77736c] hover:text-[#202522]"
        >
          ← Back to home
        </Link>

        <div className="mb-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-[#94724a]">
            Ghumi-Go / Become an owner
          </p>

          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#202522] sm:text-5xl">
            List your bike on campus.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#77736c]">
            Complete your owner verification first. After approval,
            you can create a bike listing and receive rental requests
            from fellow students.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          >
            {success}
          </div>
        )}

        {rejected && (
          <div className="mb-5 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Your previous application was rejected. You can correct
            the details and submit a new application.

            {application?.application?.verification?.rejectionReason && (
              <p className="mt-2">
                Reason: {application.application.verification.rejectionReason}
              </p>
            )}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="border border-[#ded9cf] bg-white p-6 sm:p-9"
        >
          <div className="mb-7 flex items-start gap-3 border-b border-[#e9e4da] pb-6">
            <ShieldCheck className="mt-1 shrink-0 text-[#657568]" />

            <div>
              <h2 className="font-bold text-[#202522]">
                Owner identity verification
              </h2>

              <p className="mt-1 text-xs leading-6 text-[#77736c]">
                Your document is stored privately and reviewed by
                the Ghumi-Go admin team. Maximum file size: 5 MB.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-xs font-bold text-[#202522]">
              Full name

              <input
                required
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                className={fieldClass}
                minLength={2}
                maxLength={80}
                placeholder="Name as on document"
              />
            </label>

            <label className="text-xs font-bold text-[#202522]">
              Phone number

              <input
                required
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handlePhoneChange}
                className={fieldClass}
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="10-digit mobile number"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                title="Enter a valid 10-digit Indian mobile number"
              />
            </label>

            <label className="text-xs font-bold text-[#202522] sm:col-span-2">
              Address line 1

              <input
                required
                name="addressLine1"
                value={form.addressLine1}
                onChange={handleChange}
                className={fieldClass}
                minLength={5}
                maxLength={150}
                placeholder="House, hostel or street address"
              />
            </label>

            <label className="text-xs font-bold text-[#202522] sm:col-span-2">
              Address line 2 (optional)

              <input
                name="addressLine2"
                value={form.addressLine2}
                onChange={handleChange}
                className={fieldClass}
                maxLength={150}
                placeholder="Landmark / locality"
              />
            </label>

            <label className="text-xs font-bold text-[#202522]">
              City

              <input
                required
                name="city"
                value={form.city}
                onChange={handleChange}
                className={fieldClass}
                minLength={2}
              />
            </label>

            <label className="text-xs font-bold text-[#202522]">
              State

              <input
                required
                name="state"
                value={form.state}
                onChange={handleChange}
                className={fieldClass}
                minLength={2}
              />
            </label>

            <label className="text-xs font-bold text-[#202522]">
              PIN code

              <input
                required
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                className={fieldClass}
                inputMode="numeric"
                pattern="[1-9][0-9]{5}"
                maxLength={6}
                placeholder="6-digit PIN"
              />
            </label>

            <label className="text-xs font-bold text-[#202522]">
              Document type

              <select
                name="documentType"
                value={form.documentType}
                onChange={handleChange}
                className={fieldClass}
              >
                <option value="government_id">Government ID</option>
                <option value="driving_license">Driving licence</option>
                <option value="masked_aadhaar">Masked Aadhaar</option>
              </select>
            </label>

            <label className="text-xs font-bold text-[#202522] sm:col-span-2">
              Upload identity document

              <input
                required
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  setDocument(event.target.files?.[0] || null)
                }
                className="mt-2 block w-full border border-dashed border-[#cfc7b9] bg-[#fbfaf7] p-4 text-sm file:mr-4 file:border-0 file:bg-[#202522] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
              />

              <span className="mt-2 block text-[11px] font-normal text-[#89847b]">
                JPG, PNG or WEBP · up to 5 MB
              </span>
            </label>
          </div>

          {document && (
            <p className="mt-4 flex items-center gap-2 text-xs text-[#526451]">
              <FileText size={15} />
              {document.name}
            </p>
          )}

          <button
            disabled={submitting}
            type="submit"
            className="mt-8 inline-flex min-h-12 items-center gap-2 bg-[#f29f32] px-7 text-sm font-extrabold text-[#202522] transition hover:bg-[#e58c1c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Bike size={17} />

            {submitting
              ? "Submitting application..."
              : "Submit owner application"}
          </button>
        </form>
      </div>
    </main>
  );
}
