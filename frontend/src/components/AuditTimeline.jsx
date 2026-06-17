import { formatDate } from "../utils/format";

function AuditTimeline({ entries }) {
  return (
    <div className="space-y-3">
      {entries.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-slate-950/30 p-5 text-sm text-slate-400">
          Audit history will appear here after document activity starts.
        </div>
      ) : null}
      {entries.map((entry) => (
        <div key={entry.id} className="rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-white">{entry.action.replaceAll("_", " ")}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{formatDate(entry.createdAt)}</p>
          </div>
          <p className="mt-2 text-sm text-slate-300">{entry.details || "No additional details recorded."}</p>
          <div className="mt-2 text-xs text-slate-500">
            Actor: {entry.actorName || "Public signer"} {entry.actorEmail ? `(${entry.actorEmail})` : ""}
          </div>
        </div>
      ))}
    </div>
  );
}

export default AuditTimeline;

