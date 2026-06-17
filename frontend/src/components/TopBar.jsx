import { LogOut, Search, UserCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function TopBar({ filter, onFilterChange }) {
  const { user, logout } = useAuth();

  return (
    <header className="glass-panel sticky top-0 z-20 flex flex-col gap-4 rounded-[1.5rem] px-5 py-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-sky-300">PdfSign</p>
        <h1 className="mt-1 text-2xl font-semibold text-white">Document control room</h1>
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-slate-300">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            value={filter}
            onChange={(event) => onFilterChange(event.target.value)}
            placeholder="Filter by title or status"
            className="w-full bg-transparent outline-none placeholder:text-slate-500 md:w-64"
          />
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-2">
          <UserCircle2 className="h-8 w-8 text-sky-300" />
          <div>
            <p className="text-sm font-medium text-white">{user?.name}</p>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="ml-2 inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:border-rose-400/30 hover:text-rose-200"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default TopBar;

