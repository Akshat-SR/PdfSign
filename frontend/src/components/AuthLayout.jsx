import { FileSignature, ShieldCheck } from "lucide-react";

function AuthLayout({ title, subtitle, children, asideLink }) {
  return (
    <div className="min-h-screen px-4 py-8 text-slate-100">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="glass-panel relative overflow-hidden rounded-[2rem] p-8 lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(99,102,241,0.16),transparent_30%)]" />
          <div className="relative flex h-full flex-col justify-between">
            <div>
              <div className="mb-8 inline-flex items-center gap-3 rounded-full bg-slate-900/70 px-4 py-2 text-sm text-sky-200 ring-1 ring-sky-400/20">
                <FileSignature className="h-4 w-4" />
                PdfSign workspace
              </div>
              <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white lg:text-6xl">
                Secure document signing with a built-for-teams workflow.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 lg:text-lg">
                Upload PDFs, place signing slots, share public signing links, and track every step with an audit trail.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-300">Document lifecycle</p>
                <p className="mt-2 text-2xl font-semibold text-white">Draft to signed PDF</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                <div className="flex items-center gap-2 text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-sm">Traceable events</span>
                </div>
                <p className="mt-2 text-2xl font-semibold text-white">JWT + audit history</p>
              </div>
            </div>
          </div>
        </section>

        <section className="glass-panel flex items-center rounded-[2rem] p-6 lg:p-10">
          <div className="w-full">
            <h2 className="text-3xl font-semibold text-white">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-6 text-sm text-slate-400">{asideLink}</div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AuthLayout;

