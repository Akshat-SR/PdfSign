import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, PenSquare } from "lucide-react";
import FormField from "../components/FormField";
import PdfPreview from "../components/PdfPreview";
import { apiRequest } from "../lib/api";

function PublicSigningPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [signerName, setSignerName] = useState("");
  const [signatureText, setSignatureText] = useState("");
  const [signatureImageBase64, setSignatureImageBase64] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const publicSignatures = useMemo(() => {
    if (!session?.signatureId) {
      return [];
    }
    return [
      {
        id: session.signatureId,
        signerName: session.signerName,
        x: session.signatureX,
        y: session.signatureY,
        pageNumber: session.signaturePageNumber,
      },
    ];
  }, [session]);

  useEffect(() => {
    async function loadSession() {
      try {
        setLoading(true);
        const response = await apiRequest(`/api/public/signing/${token}`);
        setSession(response);
        setSignerName(response.recipientEmail);
        setSignatureText(response.recipientEmail);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, [token]);

  async function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      setSignatureImageBase64("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setSignatureImageBase64(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      await apiRequest(`/api/public/signing/${token}/sign`, {
        method: "POST",
        body: {
          signatureId: session.signatureId,
          signerName,
          signatureText,
          signatureImageBase64,
        },
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="p-8 text-slate-300">Loading signing session...</div>;
  }

  return (
    <div className="min-h-screen px-4 py-8 text-slate-100">
      <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="glass-panel rounded-[2rem] p-5 lg:p-6">
          <div className="mb-4">
            <p className="text-xs uppercase tracking-[0.3em] text-sky-300">Public signing link</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">{session?.documentTitle}</h1>
            <p className="mt-2 text-sm text-slate-400">
              Review the document and complete your signature slot using the form on the right.
            </p>
          </div>
          <PdfPreview fileUrl={session?.documentPreviewUrl} signatures={publicSignatures} />
        </section>

        <section className="glass-panel rounded-[2rem] p-6">
          {success ? (
            <div className="space-y-4 rounded-[1.5rem] border border-emerald-400/20 bg-emerald-500/10 p-6 text-emerald-100">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6" />
                <h2 className="text-2xl font-semibold">Signature complete</h2>
              </div>
              <p>Your signature was applied successfully. You can close this page now.</p>
              <button
                onClick={() => navigate("/login")}
                className="rounded-2xl bg-white px-4 py-3 font-medium text-slate-950 transition hover:bg-slate-100"
              >
                Go to PdfSign
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 px-3 py-1 text-sm text-sky-200">
                  <PenSquare className="h-4 w-4" />
                  Signature requested
                </div>
                <h2 className="mt-4 text-2xl font-semibold text-white">Finish signing</h2>
                <p className="mt-2 text-sm text-slate-400">This link is limited to a single approved signing action.</p>
              </div>
              <FormField label="Signer name">
                <input
                  required
                  value={signerName}
                  onChange={(event) => setSignerName(event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
                />
              </FormField>
              <FormField label="Signature text">
                <input
                  required
                  value={signatureText}
                  onChange={(event) => setSignatureText(event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
                />
              </FormField>
              <FormField label="Optional signature image">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-xl file:border-0 file:bg-slate-800 file:px-3 file:py-2"
                />
              </FormField>
              {error ? <div className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div> : null}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-sky-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              >
                {submitting ? "Applying signature..." : "Sign document"}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export default PublicSigningPage;
