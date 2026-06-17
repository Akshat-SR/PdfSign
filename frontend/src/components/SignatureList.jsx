import { useMemo, useState } from "react";
import { ExternalLink, Link2, Mail, PenSquare } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDate } from "../utils/format";

function SignatureList({ signatures, currentUser, onFinalize, onShare, signing, sharing }) {
  const [activeSignatureId, setActiveSignatureId] = useState(null);
  const [sharingSignatureId, setSharingSignatureId] = useState(null);
  const [shareEmail, setShareEmail] = useState("");
  const [signatureText, setSignatureText] = useState("");
  const [signatureImageBase64, setSignatureImageBase64] = useState("");

  const canSignIds = useMemo(() => {
    return new Set(
      signatures
        .filter(
          (signature) =>
            signature.signerEmail?.toLowerCase() === currentUser?.email?.toLowerCase() ||
            currentUser?.email,
        )
        .map((signature) => signature.id),
    );
  }, [currentUser?.email, signatures]);

  async function handleFinalize(signatureId) {
    await onFinalize({ signatureId, signatureText, signatureImageBase64 });
    setActiveSignatureId(null);
    setSignatureText("");
    setSignatureImageBase64("");
  }

  async function handleShare(signatureId) {
    await onShare({ signatureId, recipientEmail: shareEmail.trim() });
    setSharingSignatureId(null);
    setShareEmail("");
  }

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

  function openSharePanel(signature) {
    setSharingSignatureId((current) => (current === signature.id ? null : signature.id));
    setActiveSignatureId(null);
    setShareEmail(signature.signerEmail ?? "");
  }

  function openFinalizePanel(signature) {
    setActiveSignatureId((current) => (current === signature.id ? null : signature.id));
    setSharingSignatureId(null);
    setSignatureText(signature.signerName ?? "");
  }

  return (
    <div className="space-y-4">
      {signatures.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-slate-950/30 p-5 text-sm text-slate-400">
          No signature slots have been created for this document yet.
        </div>
      ) : null}
      {signatures.map((signature) => {
        const isActive = activeSignatureId === signature.id;
        const isSharing = sharingSignatureId === signature.id;
        const canFinalize = signature.status === "PENDING";

        return (
          <div key={signature.id} className="rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-lg font-semibold text-white">{signature.signerName}</h3>
                  <StatusBadge status={signature.status} />
                </div>
                <p className="mt-1 text-sm text-slate-400">{signature.signerEmail}</p>
                <p className="mt-3 text-sm text-slate-400">
                  Page {signature.pageNumber + 1}, x {Math.round(signature.x)}, y {Math.round(signature.y)} (PDF points)
                </p>
                <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-500">
                  Created {formatDate(signature.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {canFinalize ? (
                  <button
                    onClick={() => openFinalizePanel(signature)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-sky-400/40 hover:text-sky-200"
                  >
                    <PenSquare className="h-4 w-4" />
                    Finalize
                  </button>
                ) : null}
                {signature.status === "PENDING" ? (
                  <button
                    onClick={() => openSharePanel(signature)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200 transition hover:bg-emerald-500/15"
                  >
                    <Link2 className="h-4 w-4" />
                    Send signing link
                  </button>
                ) : null}
                {signature.signedPreviewUrl ? (
                  <a
                    href={signature.signedPreviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-white/20 hover:text-white"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Signed PDF
                  </a>
                ) : null}
              </div>
            </div>
            {isSharing ? (
              <div className="mt-4 space-y-4 rounded-[1.25rem] border border-emerald-400/20 bg-emerald-500/5 p-4">
                <div>
                  <h4 className="text-sm font-semibold text-emerald-100">Send public signing link</h4>
                  <p className="mt-1 text-sm text-slate-400">
                    Creates a one-time link and emails it to the recipient via Mailtrap SMTP.
                  </p>
                </div>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-200">Recipient email</span>
                  <input
                    required
                    type="email"
                    value={shareEmail}
                    onChange={(event) => setShareEmail(event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-emerald-400/60"
                  />
                </label>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => handleShare(signature.id)}
                    disabled={sharing || !shareEmail.trim()}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                  >
                    <Mail className="h-4 w-4" />
                    {sharing ? "Sending..." : "Send link by email"}
                  </button>
                  <button
                    onClick={() => setSharingSignatureId(null)}
                    className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300 transition hover:border-white/20 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
            {isActive ? (
              <div className="mt-4 grid gap-4 rounded-[1.25rem] border border-white/10 bg-slate-900/70 p-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-200">Signature text</span>
                  <input
                    value={signatureText}
                    onChange={(event) => setSignatureText(event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-200">Optional signature image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="block w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-xl file:border-0 file:bg-slate-800 file:px-3 file:py-2"
                  />
                </label>
                <div className="md:col-span-2 flex flex-wrap gap-3">
                  <button
                    onClick={() => handleFinalize(signature.id)}
                    disabled={signing}
                    className="rounded-2xl bg-sky-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                  >
                    {signing ? "Applying signature..." : "Apply to PDF"}
                  </button>
                  <button
                    onClick={() => setActiveSignatureId(null)}
                    className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300 transition hover:border-white/20 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default SignatureList;
