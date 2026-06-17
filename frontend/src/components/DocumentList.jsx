import StatusBadge from "./StatusBadge";
import { formatDate } from "../utils/format";

function DocumentList({ documents, selectedId, onSelect }) {
  return (
    <div className="space-y-3">
      {documents.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-slate-950/40 p-5 text-sm text-slate-400">
          No documents yet. Upload your first PDF to start building a signature flow.
        </div>
      ) : null}
      {documents.map((document) => {
        const active = selectedId === document.id;
        return (
          <button
            key={document.id}
            onClick={() => onSelect(document.id)}
            className={`w-full rounded-[1.5rem] border p-4 text-left transition ${
              active
                ? "border-sky-400/40 bg-sky-500/10 shadow-lg shadow-sky-900/20"
                : "border-white/10 bg-slate-950/45 hover:border-white/20 hover:bg-slate-900/70"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-medium text-white">{document.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{document.originalFilename}</p>
              </div>
              <StatusBadge status={document.status} />
            </div>
            <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-500">{formatDate(document.createdAt)}</p>
          </button>
        );
      })}
    </div>
  );
}

export default DocumentList;

