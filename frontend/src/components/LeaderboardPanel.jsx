import { Medal, Trophy } from "lucide-react";
import { getInitials } from "../utils/format";

export default function LeaderboardPanel({ entries = [], loading = false }) {
  return (
    <div className="card-surface overflow-hidden">
      <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-500 dark:text-amber-400" />
          <h2 className="font-display font-bold text-base text-ink">
            Prediction Leaderboard
          </h2>
        </div>
        <span className="text-xs font-medium text-ink-muted">
          {entries.length} fan{entries.length === 1 ? "" : "s"}
        </span>
      </div>

      {loading ? (
        <div className="p-5 space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-11 rounded-xl bg-inset animate-pulse" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="p-8 text-center text-sm text-ink-muted">
          No predictions scored yet. Make a prediction to claim #1!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10.5px] font-bold uppercase tracking-wider text-ink-subtle border-b border-line bg-inset/60">
                <th className="py-2.5 px-4 text-left">Rank</th>
                <th className="py-2.5 px-4 text-left">Fan</th>
                <th className="py-2.5 px-3 text-right">Exact</th>
                <th className="py-2.5 px-3 text-right hidden sm:table-cell">Acc</th>
                <th className="py-2.5 px-4 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {entries.map((row) => (
                <tr key={row.user_id} className="hover:bg-elevated/70 transition">
                  <td className="py-3 px-4 font-mono font-bold">
                    {row.rank <= 3 ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${
                          row.rank === 1
                            ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            : row.rank === 2
                            ? "bg-slate-400/15 text-slate-600 dark:text-slate-300"
                            : "bg-orange-500/15 text-orange-600 dark:text-orange-400"
                        }`}
                      >
                        <Medal className="h-3.5 w-3.5" />
                        {row.rank}
                      </span>
                    ) : (
                      <span className="text-ink-muted pl-1.5">{row.rank}</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {getInitials(row.user_name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-semibold text-ink truncate">{row.user_name}</p>
                          {row.rank === 1 && (
                            <span className="rounded bg-amber-500/15 border border-amber-500/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-400">
                              Top Predictor
                            </span>
                          )}
                          {row.accuracy_pct >= 50 && row.scored_predictions >= 2 && (
                            <span className="rounded bg-sky-500/15 border border-sky-500/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-sky-400">
                              Sharp
                            </span>
                          )}
                        </div>
                        <p className="text-[10.5px] text-ink-subtle truncate">
                          {row.recent_points?.length > 0
                            ? `Recent: ${row.recent_points.map((p) => `+${p}`).join(", ")}`
                            : `${row.total_predictions} submitted`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-ink-secondary tabular-nums">
                    {row.correct_predictions}/{row.scored_predictions}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-ink-muted tabular-nums hidden sm:table-cell">
                    {row.accuracy_pct}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-extrabold text-brand-text tabular-nums">
                    {row.total_points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
