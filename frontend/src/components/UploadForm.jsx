import { useState } from "react";
import FormField from "./FormField";

const initialState = {
  title: "",
  file: null,
};

function UploadForm({ onSubmit, submitting }) {
  const [form, setForm] = useState(initialState);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit(form);
    setForm(initialState);
    event.target.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-5">
      <div>
        <h2 className="text-lg font-semibold text-white">Upload PDF</h2>
        <p className="mt-1 text-sm text-slate-400">Add a new document and start collecting signatures.</p>
      </div>
      <FormField label="Document title">
        <input
          required
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
          placeholder="Master Services Agreement"
        />
      </FormField>
      <FormField label="PDF file">
        <input
          required
          type="file"
          accept="application/pdf"
          onChange={(event) => setForm((current) => ({ ...current, file: event.target.files?.[0] ?? null }))}
          className="block w-full rounded-2xl border border-dashed border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-xl file:border-0 file:bg-sky-500/15 file:px-3 file:py-2 file:text-sky-200"
        />
      </FormField>
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-2xl bg-sky-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
      >
        {submitting ? "Uploading..." : "Upload document"}
      </button>
    </form>
  );
}

export default UploadForm;

