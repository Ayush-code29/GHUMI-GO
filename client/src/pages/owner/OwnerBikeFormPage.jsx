import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, UploadCloud } from "lucide-react";
import OwnerShell from "../../components/owner/OwnerShell";
import { createOwnerBike, getOwnerBike, getOwnerApiError, updateOwnerBike } from "../../services/ownerApi";

const initial = {
  brand: "", model: "", registrationNumber: "", modelYear: new Date().getFullYear(),
  bikeType: "motorcycle", fuelType: "petrol", transmission: "manual",
  pricePerDay: "", securityDeposit: "0", description: "", campus: "MANIT Bhopal",
  area: "", pickupInstructions: "", features: ""
};

const fields = [
  ["brand", "Brand", "e.g. Royal Enfield"],
  ["model", "Model", "e.g. Classic 350"],
  ["registrationNumber", "Registration number", "e.g. MP04AB1234"],
  ["modelYear", "Model year", "e.g. 2023"],
  ["pricePerDay", "Price per day (₹)", "e.g. 500"],
  ["securityDeposit", "Security deposit (₹)", "e.g. 2000"],
  ["campus", "Campus", "MANIT Bhopal"],
  ["area", "Pickup area (optional)", "e.g. Boys Hostel"],
];

function Field({ label, children, className = "" }) {
  return <label className={`block ${className}`}><span className="text-xs font-bold text-[#55534e]">{label}</span>{children}</label>;
}

const inputClass = "mt-2 w-full border border-[#d8d2c8] bg-white px-3 py-3 text-sm text-[#202522] outline-none focus:border-[#94724a]";

export default function OwnerBikeFormPage({ mode = "create" }) {
  const editing = mode === "edit";
  const { bikeId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [photos, setPhotos] = useState([]);
  const [rcDocument, setRcDocument] = useState(null);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editing) return;
    let active = true;
    getOwnerBike(bikeId).then((bike) => {
      if (!active) return;
      if (!["pending_approval", "rejected"].includes(bike.status)) {
        setError("Only pending or rejected listings can be edited. Approved listings cannot be edited while active.");
        return;
      }
      setForm({
        brand: bike.brand || "", model: bike.model || "", registrationNumber: "",
        modelYear: bike.modelYear || "", bikeType: bike.bikeType || "motorcycle",
        fuelType: bike.fuelType || "petrol", transmission: bike.transmission || "manual",
        pricePerDay: bike.pricePerDay ?? "", securityDeposit: bike.securityDeposit ?? 0,
        description: bike.description || "", campus: bike.location?.campus || "MANIT Bhopal",
        area: bike.location?.area || "", pickupInstructions: bike.location?.pickupInstructions || "",
        features: (bike.features || []).join(", "),
      });
    }).catch((err) => setError(getOwnerApiError(err))).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [editing, bikeId]);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError("");
    try {
      if (editing) {
        const payload = { ...form, modelYear: Number(form.modelYear), pricePerDay: Number(form.pricePerDay), securityDeposit: Number(form.securityDeposit), features: form.features.split(",").map(x => x.trim()).filter(Boolean) };
        delete payload.registrationNumber;
        await updateOwnerBike(bikeId, payload);
      } else {
        if (photos.length < 1) throw new Error("Upload at least one bike photo.");
        if (!rcDocument) throw new Error("Bike RC document is required.");
        const body = new FormData();
        Object.entries(form).forEach(([key, value]) => body.append(key, value));
        photos.forEach((file) => body.append("photos", file));
        body.append("rcDocument", rcDocument);
        await createOwnerBike(body);
      }
      navigate("/owner/bikes", { replace: true, state: { notice: editing ? "Listing updated and sent for re-approval." : "Bike submitted for admin approval." } });
    } catch (err) { setError(getOwnerApiError(err)); }
    finally { setSaving(false); }
  };

  if (loading) return <main className="min-h-[70vh] bg-[#f4f0e8] px-5 pt-32"><div className="mx-auto max-w-3xl animate-pulse bg-white p-10">Loading listing…</div></main>;

  return (
    <OwnerShell title={editing ? "Edit your listing." : "List a bike."} description={editing ? "Changes to a pending or rejected listing are submitted for admin re-approval." : "Add accurate vehicle details and documents. Your bike becomes public only after admin approval."}>
      <div className="mx-auto max-w-3xl border border-[#ded9cf] bg-white p-5 sm:p-8">
        <Link to="/owner/bikes" className="inline-flex items-center gap-2 text-xs font-bold text-[#77736c]"><ArrowLeft size={14} /> Back to listings</Link>
        {error && <div className="mt-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        <form onSubmit={submit} className="mt-7 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map(([name, label, placeholder]) => {
              if (editing && name === "registrationNumber") return null;
              return <Field key={name} label={label}><input className={inputClass} name={name} type={["modelYear","pricePerDay","securityDeposit"].includes(name) ? "number" : "text"} min={["modelYear","pricePerDay","securityDeposit"].includes(name) ? "0" : undefined} value={form[name]} onChange={change} placeholder={placeholder} required={!["area"].includes(name)} /></Field>;
            })}
            <Field label="Vehicle type"><select className={inputClass} name="bikeType" value={form.bikeType} onChange={change}><option value="motorcycle">Motorcycle</option><option value="scooter">Scooter</option><option value="electric">Electric</option></select></Field>
            <Field label="Fuel type"><select className={inputClass} name="fuelType" value={form.fuelType} onChange={change}><option value="petrol">Petrol</option><option value="diesel">Diesel</option><option value="electric">Electric</option><option value="hybrid">Hybrid</option></select></Field>
            <Field label="Transmission"><select className={inputClass} name="transmission" value={form.transmission} onChange={change}><option value="manual">Manual</option><option value="automatic">Automatic</option></select></Field>
            <Field label="Features (comma separated)"><input className={inputClass} name="features" value={form.features} onChange={change} placeholder="ABS, USB charging, helmet" /></Field>
          </div>

          <Field label="Description"><textarea className={inputClass} name="description" rows={5} minLength={20} maxLength={2000} value={form.description} onChange={change} placeholder="Describe the bike, condition and what the renter should know…" required /></Field>
          <Field label="Pickup instructions (optional)"><textarea className={inputClass} name="pickupInstructions" rows={3} value={form.pickupInstructions} onChange={change} placeholder="Where and how should the renter collect the bike?" /></Field>

          {!editing && (
            <div className="grid gap-5 border-t border-[#eee9df] pt-6 sm:grid-cols-2">
              <Field label="Bike photos (1–10, JPG/PNG/WEBP, max 5 MB each)">
                <input className="mt-3 block w-full text-xs" type="file" accept="image/jpeg,image/png,image/webp" multiple required onChange={(e) => setPhotos(Array.from(e.target.files || []).slice(0, 10))} />
                <p className="mt-2 text-[11px] text-[#89847b]">{photos.length} photo(s) selected</p>
              </Field>
              <Field label="Registration Certificate (RC) document (PDF/JPG/PNG/WEBP)">
                <input className="mt-3 block w-full text-xs" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" required onChange={(e) => setRcDocument(e.target.files?.[0] || null)} />
                <p className="mt-2 text-[11px] text-[#89847b]">{rcDocument?.name || "No document selected"}</p>
              </Field>
            </div>
          )}

          <div className="flex items-start gap-2 border border-[#eee9df] bg-[#f8f6f1] p-4 text-xs leading-5 text-[#77736c]">
            <UploadCloud size={16} className="mt-0.5 shrink-0 text-[#94724a]" />
            {editing ? "The backend does not allow changing registration number or replacing RC/photos through this edit endpoint. Any saved edit resets the listing to pending approval." : "Your RC is stored privately for verification. Public users will not see the document. The listing stays pending until an admin approves it."}
          </div>

          <button disabled={saving || Boolean(error && editing)} className="w-full bg-[#202522] px-6 py-4 text-sm font-extrabold text-white disabled:opacity-50">{saving ? "Saving…" : editing ? "Save changes for review" : "Submit bike for approval"}</button>
        </form>
      </div>
    </OwnerShell>
  );
}
