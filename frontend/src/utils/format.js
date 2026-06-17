export function formatDate(value) {
  if (!value) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function statusTone(status) {
  switch (status) {
    case "SIGNED":
      return "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30";
    case "PARTIALLY_SIGNED":
      return "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30";
    case "PENDING_SIGNATURE":
    case "PENDING":
      return "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30";
    case "REJECTED":
      return "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30";
    default:
      return "bg-slate-500/15 text-slate-300 ring-1 ring-slate-500/30";
  }
}

