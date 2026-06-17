import { useEffect, useState } from "react";
import FormField from "./FormField";

const initialForm = {
  signerName: "",
  signerEmail: "",
  x: "",
  y: "",
  pageNumber: 0,
};

function SignatureForm({ onSubmit, submitting, coordinateHint }) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (!coordinateHint) {
      return;
    }
    setForm((current) => ({
      ...current,
      x: coordinateHint.x,
      y: coordinateHint.y,
      pageNumber: coordinateHint.pageNumber,
    }));
  }, [coordinateHint]);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit({
      ...form,
      x: Number(form.x),
      y: Number(form.y),
      pageNumber: Number(form.pageNumber),
    });
    setForm(initialForm);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-5">
      <div>
        <h3 className="text-lg font-semibold text-white">Create signature slot</h3>
        <p className="mt-1 text-sm text-slate-400">Choose a signer and place their signature coordinates on the PDF.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Signer name">
          <input
            required
            value={form.signerName}
            onChange={(event) => setForm((current) => ({ ...current, signerName: event.target.value }))}
            className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
          />
        </FormField>
        <FormField label="Signer email">
          <input
            required
            type="email"
            value={form.signerEmail}
            onChange={(event) => setForm((current) => ({ ...current, signerEmail: event.target.value }))}
            className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
          />
        </FormField>
        <FormField label="X coordinate" hint="PDF points from the left edge.">
          <input
            required
            type="number"
            min="0"
            value={form.x}
            onChange={(event) => setForm((current) => ({ ...current, x: event.target.value }))}
            className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
          />
        </FormField>
        <FormField label="Y coordinate" hint="PDF points from the bottom edge.">
          <input
            required
            type="number"
            min="0"
            value={form.y}
            onChange={(event) => setForm((current) => ({ ...current, y: event.target.value }))}
            className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
          />
        </FormField>
        <FormField label="Page number" hint="Zero-based, so the first page is 0.">
          <input
            required
            type="number"
            min="0"
            value={form.pageNumber}
            onChange={(event) => setForm((current) => ({ ...current, pageNumber: event.target.value }))}
            className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
          />
        </FormField>
      </div>
      {coordinateHint ? (
        <div className="rounded-2xl bg-sky-500/10 px-4 py-3 text-sm text-sky-200">
          Captured from preview: x {coordinateHint.x}, y {coordinateHint.y}, page {coordinateHint.pageNumber}
        </div>
      ) : null}
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-2xl bg-white px-4 py-3 font-medium text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
      >
        {submitting ? "Saving..." : "Save signature slot"}
      </button>
    </form>
  );
}

export default SignatureForm;

