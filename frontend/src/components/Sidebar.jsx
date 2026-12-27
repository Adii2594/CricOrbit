import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Activity, Home, MessageCircle, PlayCircle, Search, Sparkles, Target, Trophy, User, Shield } from "lucide-react";
import { matchApi } from "../api/client";
import { useAuth } from "../context/AuthContext";

const ITEMS = [
  ["/", "Home", Home],
  ["/live", "Live Matches", PlayCircle],
  ["/predictions", "Predictions", Target],
  ["/leaderboard", "Leaderboard", Trophy],
  ["/chat", "Fan Chat", MessageCircle],
  ["/ask", "Ask the Match", Sparkles],
  ["/profile", "Profile", User],
];
const TABS = [["/", "Home", Home], ["/live", "Live", PlayCircle], ["/predictions", "Predict", Target], ["/leaderboard", "Ranks", Trophy], ["/chat", "Chat", MessageCircle], ["/ask", "Ask", Sparkles]];

export default function Sidebar() {
  const { pathname } = useLocation();
  const { user, isAdmin } = useAuth();
  // Profile is for signed-in users only.
  const base = user ? ITEMS : ITEMS.filter(([to]) => to !== "/profile");
  const items = isAdmin ? [...base, ["/admin", "Admin", Shield]] : base;
  const active = (to) => (to === "/live" ? pathname === to || pathname.startsWith("/matches/") : pathname === to);
  return (
    <aside className="lg:w-60 lg:min-h-screen shrink-0 bg-[#eaf7fe] border-b lg:border-b-0 lg:border-r border-blue-900/60 p-3 lg:p-4">
      <Link to="/" className="flex items-center gap-2 text-xl font-extrabold leading-tight text-slate-50">
        <Activity className="h-9 w-9 text-sky-400" />
        <span>Krikbuzz <br className="hidden lg:block" /><span className="text-cyan-400">Live</span></span>
      </Link>
      <nav aria-label="Main" className="mt-6 hidden lg:flex flex-col gap-1">
        {items.map(([to, label, Icon]) => (
          <Link key={to} to={to} aria-current={active(to) ? "page" : undefined}
            className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition ${
              active(to) ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white" : "text-slate-200 hover:bg-blue-900/40"
            }`}>
            <Icon className="h-5 w-5" /> {label}
          </Link>
        ))}
      </nav>
      <nav aria-label="Mobile" className="lg:hidden fixed inset-x-0 bottom-0 z-50 grid grid-cols-6 border-t border-blue-900 bg-[#eaf7fe] pb-[env(safe-area-inset-bottom)]">
        {TABS.map(([to, label, Icon]) => (
          <Link key={to} to={to} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${active(to) ? "text-cyan-300" : "text-slate-400"}`}>
            <Icon className="h-5 w-5" />{label}
          </Link>
        ))}
      </nav>
      <div className="hidden lg:block mt-6 rounded-2xl border border-blue-700/60 bg-blue-950/60 p-4 text-center">
        <Trophy className="mx-auto h-10 w-10 text-amber-400" />
        <p className="mt-2 font-bold text-amber-300">Play. Predict. Win!</p>
        <p className="mt-1 text-xs text-slate-300">Earn points and climb the leaderboard</p>
        {!user && <Link to="/signup" className="mt-3 inline-block rounded-full bg-sky-500 px-5 py-2 text-sm font-bold text-white">Join Now</Link>}
      </div>
    </aside>
  );
}

export function TopBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    matchApi.list().then((r) => setMatches(Array.isArray(r) ? r : r.matches || [])).catch(() => {});
  }, []);

  function search(e) {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    const found = q && matches.find((m) => `${m.title} ${m.team_a} ${m.team_b}`.toLowerCase().includes(q));
    if (found) navigate(`/matches/${found.id}`);
  }

  return (
    <header className="flex items-center justify-between gap-3 px-4 py-3">
      <form onSubmit={search} className="flex min-w-0 flex-1 max-w-md items-center gap-2 rounded-full border border-blue-900 bg-blue-950/60 px-4 py-2">
        <Search className="h-4 w-4 text-slate-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search matches"
          placeholder="Search matches, teams..." className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </form>
      {user ? (
        <div className="flex items-center gap-2 text-sm">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-sky-600 font-bold">{(user.name || "?")[0]}</span>
          <Link to="/profile" className="hidden sm:inline font-semibold">{user.name}</Link>
          <Link to="/profile" aria-label="Profile" className="sm:hidden text-slate-300"><User className="h-5 w-5" /></Link>
          <button onClick={() => { logout(); navigate("/"); }} className="text-slate-400 hover:text-white">Log out</button>
        </div>
      ) : (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Link to="/login" className="rounded-full bg-sky-500 px-3 py-2 text-sm font-bold text-white">Sign In</Link>
          <Link to="/signup" className="rounded-full border border-blue-700 px-3 py-2 text-sm font-bold">Register</Link>
        </div>
      )}
    </header>
  );
}
