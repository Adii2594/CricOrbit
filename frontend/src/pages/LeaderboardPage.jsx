import { useEffect, useState } from "react";
import { Medal, Trophy } from "lucide-react";
import { matchApi } from "../api/client";
import { getInitials } from "../utils/format";
import LeaderboardPanel from "../components/LeaderboardPanel";
import RadialGauge from "../components/RadialGauge";

export default function LeaderboardPage() {
  const [matches, setMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState("demo");
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    matchApi
      .list()
      .then((data) => {
        setMatches(data);
        if (data.length > 0 && !data.some((m) => m.id === "demo")) {
          setSelectedMatch(data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    matchApi
      .leaderboard(selectedMatch)
      .then((res) => setEntries(res.entries || []))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [selectedMatch]);

  const top3 = entries.slice(0, 3);
  const podiumOrder =
    top3.length === 3
      ? [top3[1], top3[0], top3[2]]
      : top3;

  return (
    <div className="max-w-5xl mx-auto space-y-7 animate-fade-up">
      {/* Header */}
      <div className="hero-arena p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5 relative z-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <Trophy className="h-3.5 w-3.5" />
            Season Rankings
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-ink">
            Live Prediction Leaderboard
          </h1>
          <p className="text-sm text-ink-muted">
            Rankings recalculate automatically after every completed over.
          </p>
        </div>

        <select
          value={selectedMatch}
          onChange={(e) => setSelectedMatch(e.target.value)}
          className="input-field sm:w-72 relative z-10 bg-surface font-semibold"
          aria-label="Select match leaderboard"
        >
          {matches.map((m) => (
            <option key={m.id} value={m.id}>
              {m.team_a_short} vs {m.team_b_short} ({m.status})
            </option>
          ))}
        </select>
      </div>

      {/* Top 3 Podium */}
      {!loading && top3.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {podiumOrder.map((entry) => {
            const isFirst = entry.rank === 1;
            const isSecond = entry.rank === 2;
            const ringCls = isFirst
              ? "border-amber-400/60 bg-gradient-to-b from-amber-500/15 via-surface to-surface md:-translate-y-2 shadow-elevated"
              : isSecond
              ? "border-slate-400/45 bg-gradient-to-b from-slate-400/12 via-surface to-surface"
              : "border-orange-500/40 bg-gradient-to-b from-orange-500/10 via-surface to-surface";
            const badgeCls = isFirst
              ? "bg-amber-400 text-slate-950"
              : isSecond
              ? "bg-slate-300 text-slate-900"
              : "bg-orange-400 text-slate-950";
            const gaugeColor = isFirst ? "gold" : isSecond ? "sky" : "brand";

            return (
              <div
                key={entry.user_id}
                className={`rounded-2xl border p-5 flex flex-col items-center text-center gap-3 ${ringCls}`}
              >
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${badgeCls}`}
                >
                  <Medal className="h-3 w-3" />#{entry.rank}
                </span>

                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white font-display font-extrabold text-lg flex items-center justify-center shadow-lg ring-4 ring-surface">
                  {getInitials(entry.user_name)}
                </div>

                <div>
                  <p className="font-display font-bold text-base text-ink">
                    {entry.user_name}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {entry.correct_predictions}/{entry.scored_predictions} exact hits
                  </p>
                </div>

                <div className="flex items-center justify-center gap-5 w-full pt-2 border-t border-line/70">
                  <div>
                    <p className="font-display font-extrabold text-2xl text-brand-text tabular-nums">
                      {entry.total_points}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-ink-subtle font-bold">
                      Points
                    </p>
                  </div>
                  <RadialGauge
                    value={entry.accuracy_pct}
                    max={100}
                    displayValue={`${Math.round(entry.accuracy_pct)}%`}
                    color={gaugeColor}
                    size={68}
                  />
                </div>
              </div>
            );
          })}
        </section>
      )}

      <LeaderboardPanel entries={entries} loading={loading} />
    </div>
  );
}
