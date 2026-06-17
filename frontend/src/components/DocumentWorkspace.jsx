import { useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, FileText, Link2, Check, Copy } from "lucide-react";
import PdfPreview from "./PdfPreview";
import SignatureForm from "./SignatureForm";
import SignatureList from "./SignatureList";
import AuditTimeline from "./AuditTimeline";
import StatusBadge from "./StatusBadge";
import { formatDate } from "../utils/format";

function DocumentWorkspace({
  document,
  signatures,
  auditEntries,
  coordinateHint,
  onCoordinateSelect,
  onCreateSignature,
  creatingSignature,
  onFinalizeSignature,
  finalizingSignature,
  onShareLink,
  sharingLink,
  currentUser,
  shareResult,
}) {
  const [previewMode, setPreviewMode] = useState("active");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setPreviewMode(document?.signedPreviewUrl ? "signed" : "original");
  }, [document?.id, document?.signedPreviewUrl]);

  useEffect(() => {
    setCopiedLink(false);
  }, [shareResult?.signingUrl]);

  const signedCount = useMemo(
    () => signatures.filter((signature) => signature.status === "SIGNED").length,
    [signatures],
  );

  const previewUrl =
    previewMode === "signed" && document?.signedPreviewUrl ? document.signedPreviewUrl : document?.previewUrl;

  if (!document) {
    return (
      <div className="glass-panel flex min-h-[70vh] items-center justify-center rounded-[2rem] p-8 text-center">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-sky-300">No document selected</p>
          <h2 className="mt-4 text-3xl font-semibold text-white">Choose a PDF from the sidebar.</h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
            Once a document is selected, you can preview the PDF, place signature coordinates, share public links, and review the audit trail.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-[2rem] p-5 lg:p-7">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-3xl font-semibold text-white">{document.title}</h2>
              <StatusBadge status={document.status} />
            </div>
            <p className="mt-2 text-sm text-slate-400">{document.originalFilename}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">
              <span>Owner: {document.ownerName}</span>
              <span>Created: {formatDate(document.createdAt)}</span>
              <span>Signed slots: {signedCount}/{signatures.length}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={document.previewUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-white/20 hover:text-white"
            >
              <FileText className="h-4 w-4" />
              Original PDF
            </a>
            {document.signedPreviewUrl ? (
              <a
                href={document.signedPreviewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200 transition hover:bg-emerald-500/15"
              >
                <Download className="h-4 w-4" />
                Signed PDF
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <section className="glass-panel rounded-[2rem] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-white">Interactive PDF preview</h3>
              <p className="text-sm text-slate-400">
                {document.signedPreviewUrl
                  ? "Signed previews are shown automatically after signing. Switch back to the original when you need to place more slots."
                  : "Click anywhere on the PDF to capture placement coordinates."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {document.signedPreviewUrl ? (
                <>
                  <button
                    onClick={() => setPreviewMode("signed")}
                    className={`rounded-2xl px-4 py-2 text-sm transition ${
                      previewMode === "signed"
                        ? "bg-emerald-500 text-slate-950"
                        : "border border-white/10 text-slate-200 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    Signed preview
                  </button>
                  <button
                    onClick={() => setPreviewMode("original")}
                    className={`rounded-2xl px-4 py-2 text-sm transition ${
                      previewMode === "original"
                        ? "bg-sky-500 text-slate-950"
                        : "border border-white/10 text-slate-200 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    Original preview
                  </button>
                </>
              ) : null}
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-white/20 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" />
                Open full preview
              </a>
            </div>
          </div>
          <PdfPreview
            fileUrl={previewUrl}
            signatures={signatures}
            onCoordinateSelect={onCoordinateSelect}
            interactive
          />
        </section>

        <section className="space-y-6">
          <SignatureForm
            onSubmit={onCreateSignature}
            submitting={creatingSignature}
            coordinateHint={coordinateHint}
          />
          {shareResult ? (
            <div className="rounded-[1.5rem] border border-emerald-400/20 bg-emerald-500/10 p-5 text-sm text-emerald-100">
              <div className="mb-2 flex items-center gap-2 font-semibold">
                <Link2 className="h-4 w-4" />
                Public signing link ready
              </div>
              <p className="text-emerald-200">
                {shareResult.emailSent
                  ? `Email sent to ${shareResult.recipientEmail} via Mailtrap SMTP.`
                  : `Mail is disabled on the server. Copy the link below and send it to ${shareResult.recipientEmail} manually.`}
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                <p className="flex-1 break-all rounded-2xl bg-slate-950/50 px-4 py-3 text-emerald-100">{shareResult.signingUrl}</p>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(shareResult.signingUrl);
                    setCopiedLink(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100 transition hover:bg-emerald-500/25"
                >
                  {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedLink ? "Copied" : "Copy link"}
                </button>
              </div>
              <p className="mt-2 text-emerald-300">Expires: {formatDate(shareResult.expiresAt)}</p>
            </div>
          ) : null}
        </section>
      </div>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="glass-panel rounded-[2rem] p-5">
          <div className="mb-4">
            <h3 className="text-xl font-semibold text-white">Signature workflow</h3>
            <p className="text-sm text-slate-400">Finalize signatures directly or send public links through Mailtrap-backed SMTP.</p>
          </div>
          <SignatureList
            signatures={signatures}
            currentUser={currentUser}
            onFinalize={onFinalizeSignature}
            onShare={onShareLink}
            signing={finalizingSignature}
            sharing={sharingLink}
          />
        </div>
        <div className="glass-panel rounded-[2rem] p-5">
          <div className="mb-4">
            <h3 className="text-xl font-semibold text-white">Audit trail</h3>
            <p className="text-sm text-slate-400">Every upload, view, signature event, and public-share action is tracked here.</p>
          </div>
          <AuditTimeline entries={auditEntries} />
        </div>
      </section>
    </div>
  );
}

export default DocumentWorkspace;
