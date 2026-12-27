import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, BarChart3, MessageSquare, PlayCircle, Sparkles, Target, Trophy } from "lucide-react";
import { matchApi } from "../api/client";
import MatchCard from "../components/MatchCard";
import { MatchCardSkeleton } from "../components/Skeletons";
import { useMatches } from "../hooks/useMatches";
import { formatDateTime } from "../utils/format";

const FEATURES = [
  [Activity, "Live Match Centre", "Scores, scorecards and commentary as each ball is bowled.", "/live"],
  [PlayCircle, "Interactive Ground", "Watch each delivery on a fullscreen ground view.", "/matches/demo"],
  [Target, "Match Predictions", "Call the next over and earn points.", "/predictions"],
  [BarChart3, "Advanced Analytics", "Run rates, overs, partnerships and win estimates.", "/matches/demo"],
  [MessageSquare, "Fan Community", "Talk through the match in a moderated room.", "/chat"],
  [Sparkles, "AI Match Assistant", "Ask questions answered from match data.", "/ask"],
];

export default function HomePage() {
  const { matches, loading, error } = useMatches();
  const live = matches.filter((m) => m.status === "live");
  const upcoming = matches.filter((m) => m.status === "upcoming");
  const boardMatch = live[0] || matches[0];
  const [leaders, setLeaders] = useState([]);

  useEffect(() => {
    if (!boardMatch?.id) return;
    matchApi.leaderboard(boardMatch.id).then((r) => setLeaders((r.entries || []).slice(0, 5))).catch(() => {});
  }, [boardMatch?.id]);

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-blue-700/60 bg-[radial-gradient(ellipse_at_top,#1d4ed8_0%,#0a1a45_40%,#040b22_80%)] px-5 py-14 sm:px-10 sm:py-24 text-center">
        <svg aria-hidden="true" viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full opacity-40">
          <ellipse cx="400" cy="330" rx="430" ry="130" fill="#14532d" />
          <ellipse cx="400" cy="330" rx="330" ry="95" fill="none" stroke="#e2e8f0" strokeDasharray="6 8" />
          <path d="M378 215h44l22 85h-88z" fill="#c9a873" />
          {[60, 740].map((x) => (
            <g key={x} stroke="#93c5fd" strokeWidth="4">
              <line x1={x} x2={x} y1="240" y2="60" />
              <rect x={x - 28} y="36" width="56" height="26" rx="4" fill="#e0f2fe" />
            </g>
          ))}
        </svg>
        <div className="relative mx-auto max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">Every Ball. Every Moment. <span className="text-cyan-300">Every Fan.</span></h1>
          <p className="mt-4 text-slate-200">Experience cricket like never before with real-time scores, match insights, predictions, and an interactive fan community.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/live" className="rounded-full bg-sky-500 px-6 py-3 font-bold text-white hover:bg-sky-400">Explore Live Matches</Link>
            <Link to="/predictions" className="rounded-full border border-blue-400/60 bg-blue-950/70 px-6 py-3 font-bold hover:border-cyan-300">Explore Predictions</Link>
          </div>
        </div>
      </section>

      {error && <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>}

      <section>
        <h2 className="mb-4 text-xl font-bold">Featured live matches</h2>
        {loading ? <MatchCardSkeleton /> : live.length === 0 ? (
          <p className="card-surface p-5 text-sm text-slate-400">No match is live right now. <Link to="/live" className="text-cyan-300">See all matches</Link>.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{live.map((m) => <MatchCard key={m.id} match={m} />)}</div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Upcoming matches</h2>
        {upcoming.length === 0 ? <p className="card-surface p-5 text-sm text-slate-400">No upcoming fixtures scheduled.</p> : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {upcoming.map((m) => (
              <div key={m.id}>
                <MatchCard match={m} />
                <Countdown to={m.start_time} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Platform features</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {FEATURES.map(([Icon, title, text, to]) => (
            <Link key={title} to={to} className="rounded-2xl border border-blue-900/70 bg-[#eaf7fe] p-5 transition hover:-translate-y-0.5 hover:border-cyan-400/60">
              <Icon className="h-6 w-6 text-cyan-300" />
              <h3 className="mt-3 font-bold">{title}</h3>
              <p className="mt-1 text-sm text-slate-400">{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-blue-900/70 bg-[#eaf7fe] p-5">
        <h2 className="flex items-center gap-2 text-xl font-bold"><Trophy className="h-5 w-5 text-amber-400" />Leaderboard</h2>
        {boardMatch && <p className="text-xs text-slate-400">{boardMatch.title}</p>}
        {leaders.length === 0 ? <p className="mt-3 text-sm text-slate-400">No points yet for this match. Make a prediction to appear here.</p> : (
          <ol className="mt-3 divide-y divide-blue-900/60">
            {leaders.map((e) => (
              <li key={e.user_id} className="flex items-center gap-3 py-2 text-sm">
                <b className="w-6 text-amber-300">{e.rank}</b><span className="flex-1">{e.user_name}</span><b className="text-cyan-300">{e.total_points} pts</b>
              </li>
            ))}
          </ol>
        )}
        <Link to="/leaderboard" className="mt-3 inline-block text-sm text-cyan-300">Full leaderboard →</Link>
      </section>
    </div>
  );
}

// The API sends UTC times; SQLite returns them without a zone suffix.
function Countdown({ to }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (!to) return null;
  const start = Date.parse(/(Z|[+-]\d\d:\d\d)$/.test(to) ? to : `${to}Z`);
  const left = Math.floor((start - now) / 1000);
  if (!(left > 0)) return null;
  const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60;
  return (
    <p className="mt-1 text-center text-sm text-cyan-300 tabular-nums" title={formatDateTime(new Date(start).toISOString())}>
      Starts in {d > 0 && `${d}d `}{h}h {m}m {left % 60}s
    </p>
  );
}
