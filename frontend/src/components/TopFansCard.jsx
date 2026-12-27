import { Crown } from "lucide-react";
import { Link } from "react-router-dom";
import { getInitials } from "../utils/format";

export default function TopFansCard({ entries = [] }) {
  const top3 = entries.slice(0, 3);

  return (
    <div className="card-surface overflow-hidden">
      <div className="px-5 py-3 border-b border-line flex items-center justify-between gap-2 bg-gradient-to-r from-amber-500/10 via-transparent to-brand/5">
        <div className="flex items-center gap-2">
          <Crown className="h-4 w-4 text-amber-500 dark:text-amber-400" />
          <h3 className="font-display font-bold text-sm text-ink">
            Top Fans This Match
          </h3>
        </div>
        <Link
          to="/leaderboard"
          className="text-[11px] font-bold text-brand-text hover:underline"
        >
          View All →
        </Link>
      </div>

      {top3.length === 0 ? (
        <p className="px-5 py-4 text-xs text-ink-muted text-center">
          Predict the next over to claim #1 on the match podium!
        </p>
      ) : (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {top3.map((fan) => {
            const rankBadge =
              fan.rank === 1
                ? "bg-amber-400 text-slate-950"
                : fan.rank === 2
                ? "bg-slate-300 text-slate-900"
                : "bg-orange-400 text-slate-950";
            return (
              <div
                key={fan.user_id}
                className="flex items-center gap-3 rounded-xl border border-line bg-inset/70 px-3 py-2.5"
              >
                <span
                  className={`h-6 w-6 rounded-full text-[11px] font-extrabold flex items-center justify-center shrink-0 ${rankBadge}`}
                >
                  {fan.rank}
                </span>
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {getInitials(fan.user_name)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink truncate">{fan.user_name}</p>
                  <p className="text-[11px] font-mono font-bold text-brand-text tabular-nums">
                    {fan.total_points} pts
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
