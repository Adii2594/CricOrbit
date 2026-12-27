import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Flame,
  MessageSquare,
  Radio,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { matchApi } from "../api/client";
import MatchCard from "../components/MatchCard";
import TeamBadge from "../components/TeamBadge";
import RadialGauge from "../components/RadialGauge";
import { MatchCardSkeleton } from "../components/Skeletons";

const FILTERS = [
  { id: "all", label: "All Matches" },
  { id: "live", label: "Live" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

export default function HomePage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let active = true;
    matchApi
      .list()
      .then((data) => {
        if (active) setMatches(data);
      })
      .catch((err) => {
        if (active) setError(err.userMessage || "Failed to load matches.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const liveMatches = matches.filter((m) => m.status === "live");
  const upcomingMatches = matches.filter((m) => m.status === "upcoming");
  const completedMatches = matches.filter((m) => m.status === "completed");
  const featured = liveMatches[0] || matches[0];
  const featuredInn = featured?.innings_scores?.find(
    (i) => i.innings_number === featured.current_innings
  );

  const visibleMatches =
    filter === "live"
      ? liveMatches
      : filter === "upcoming"
      ? upcomingMatches
      : filter === "completed"
      ? completedMatches
      : matches;

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Stadium Hero Arena */}
      <section className="hero-arena p-6 sm:p-8 lg:p-10">
        {/* Decorative pitch lines */}
        <div className="absolute inset-0 pitch-grid-bg opacity-60 pointer-events-none" />
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand/35 bg-brand/10 px-3.5 py-1 text-xs font-bold text-brand-text">
              <Zap className="h-3.5 w-3.5" />
              Real-Time Broadcast Match Centre
            </div>

            <h1 className="text-3xl sm:text-5xl font-display font-extrabold text-ink tracking-tight leading-[1.08]">
              Cricket feels closer{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500">
                ball by ball.
              </span>
            </h1>

            <p className="text-ink-muted text-sm sm:text-base max-w-xl leading-relaxed">
              Sub-second WebSocket scoreboards powered by Redis Pub/Sub and PostgreSQL.
              Predict every upcoming over, climb the live fan leaderboard, join moderated
              match chat, and ask grounded AI questions from verified ball records.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={`/matches/${featured?.id || "demo"}`}
                className="btn-primary !px-5 !py-3 text-sm"
              >
                <Radio className="h-4 w-4" />
                Enter Live Arena
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/leaderboard" className="btn-secondary !px-5 !py-3 text-sm">
                <Trophy className="h-4 w-4 text-amber-500" />
                View Leaderboard
              </Link>
            </div>

            {/* Live Pulse Mini Counters */}
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-ink-muted">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse-live" />
                <span className="font-semibold text-ink tabular-nums">
                  {liveMatches.length}
                </span>
                <span>Live now</span>
              </div>
              <div className="flex items-center gap-2">
                <CalendarClock className="h-3.5 w-3.5 text-sky-500" />
                <span className="font-semibold text-ink tabular-nums">
                  {upcomingMatches.length}
                </span>
                <span>Upcoming</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-text" />
                <span className="font-semibold text-ink tabular-nums">
                  {completedMatches.length}
                </span>
                <span>Completed</span>
              </div>
            </div>
          </div>

          {/* Featured Live Spotlight Card */}
          <div className="lg:col-span-5">
            {loading ? (
              <MatchCardSkeleton />
            ) : featured ? (
              <Link
                to={`/matches/${featured.id}`}
                className="block rounded-2xl border border-line bg-surface/90 backdrop-blur-md p-5 sm:p-6 space-y-5 shadow-elevated hover:border-brand/55 transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Flame className="h-4 w-4 text-amber-500 shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted truncate">
                      {featured.series_name || "Featured Match"}
                    </span>
                  </div>
                  {featured.status === "live" ? (
                    <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/40 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-500">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse-live" />
                      Live
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-elevated border border-line px-2.5 py-0.5 text-[10px] font-bold uppercase text-ink-muted">
                      {featured.status}
                    </span>
                  )}
                </div>

                {/* Teams VS */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <TeamBadge shortCode={featured.team_a_short} size="lg" ring />
                    <div className="min-w-0">
                      <p className="font-display font-extrabold text-lg text-ink leading-tight">
                        {featured.team_a_short}
                      </p>
                      <p className="text-[11px] text-ink-muted truncate">
                        {featured.team_a}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-display font-extrabold px-2.5 py-1 rounded-full bg-inset border border-line text-ink-subtle shrink-0">
                    VS
                  </span>
                  <div className="flex items-center gap-3 text-right min-w-0">
                    <div className="min-w-0">
                      <p className="font-display font-extrabold text-lg text-ink leading-tight">
                        {featured.team_b_short}
                      </p>
                      <p className="text-[11px] text-ink-muted truncate">
                        {featured.team_b}
                      </p>
                    </div>
                    <TeamBadge shortCode={featured.team_b_short} size="lg" ring />
                  </div>
                </div>

                {/* Score + CRR Gauge */}
                <div className="rounded-2xl bg-inset border border-line p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                      {featuredInn?.batting_team || featured.team_a} Innings
                    </p>
                    <p className="text-3xl sm:text-4xl font-display font-extrabold text-ink tabular-nums tracking-tight mt-0.5">
                      {featuredInn?.total_runs ?? 0}/{featuredInn?.total_wickets ?? 0}
                    </p>
                    <p className="font-mono text-xs font-semibold text-brand-text tabular-nums mt-0.5">
                      ({featuredInn?.overs_display ?? "0.0"} ov)
                    </p>
                  </div>
                  <RadialGauge
                    value={featuredInn?.run_rate ?? 0}
                    max={14}
                    label="CRR"
                    displayValue={Number(featuredInn?.run_rate ?? 0).toFixed(2)}
                    color="brand"
                    size={90}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-bold text-brand-text">
                  <span>Open Live Scorecard &amp; Predictions</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                </div>
              </Link>
            ) : (
              <div className="card-surface p-8 text-center text-sm text-ink-muted">
                No matches available yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-500 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Feature Pillars Bento */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            icon: Activity,
            title: "Live WebSockets",
            desc: "Replay-safe Redis Pub/Sub ball delivery with instant reconnect.",
            tone: "bg-brand/12 text-brand-text border-brand/25",
          },
          {
            icon: Target,
            title: "Over Predictions",
            desc: "Call 0–5, 6–10, or 11+ runs before every over locks.",
            tone: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25",
          },
          {
            icon: MessageSquare,
            title: "Moderated Fan Chat",
            desc: "Real-time fan reactions protected by Redis rate limits & AI.",
            tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25",
          },
          {
            icon: Sparkles,
            title: "Ask the Match AI",
            desc: "Verified Q&A answers grounded strictly in match records.",
            tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400 border-violet-500/25",
          },
        ].map(({ icon: Icon, title, desc, tone }) => (
          <div
            key={title}
            className="card-surface p-4 flex items-start gap-3.5 hover:border-line-strong transition"
          >
            <div
              className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${tone}`}
            >
              <Icon className="h-[18px] w-[18px]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-display font-bold text-ink">{title}</h3>
              <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Matches Directory with Filter Pills */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-extrabold text-ink flex items-center gap-2.5">
              Matches Arena
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Jump into live coverage, upcoming fixtures, or final scorecards.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-2xl border border-line bg-surface p-1 shadow-card overflow-x-auto"
            role="tablist"
            aria-label="Filter matches by status"
          >
            {FILTERS.map((f) => {
              const count =
                f.id === "live"
                  ? liveMatches.length
                  : f.id === "upcoming"
                  ? upcomingMatches.length
                  : f.id === "completed"
                  ? completedMatches.length
                  : matches.length;
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                    active
                      ? "bg-brand text-brand-ink shadow-sm"
                      : "text-ink-muted hover:text-ink hover:bg-elevated"
                  }`}
                >
                  {f.id === "live" && !active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse-live" />
                  )}
                  {f.label}
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-mono tabular-nums ${
                      active ? "bg-black/15 text-brand-ink" : "bg-inset text-ink-subtle"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            <MatchCardSkeleton />
            <MatchCardSkeleton />
            <MatchCardSkeleton />
          </div>
        ) : visibleMatches.length === 0 ? (
          <div className="card-surface p-10 text-center space-y-2">
            <p className="font-display font-bold text-ink">
              No {filter === "all" ? "" : filter} matches right now
            </p>
            <p className="text-xs text-ink-muted">
              Admins can launch the demo match simulator anytime from the Control Centre.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {visibleMatches.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
