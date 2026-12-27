import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import TeamBadge from "./TeamBadge";
import { formatDateTime, teamAccentHex } from "../utils/format";

export default function MatchCard({ match }) {
  const isLive = match.status === "live";
  const isCompleted = match.status === "completed";

  const inn1 = match.innings_scores?.find((i) => i.innings_number === 1);
  const inn2 = match.innings_scores?.find((i) => i.innings_number === 2);

  const scoreForTeam = (teamName) => {
    const found = [inn1, inn2].find(
      (i) => i && i.batting_team === teamName && i.status !== "not_started"
    );
    if (!found) return null;
    return {
      runs: `${found.total_runs}/${found.total_wickets}`,
      overs: `${found.overs_display}`,
    };
  };

  const scoreA = scoreForTeam(match.team_a);
  const scoreB = scoreForTeam(match.team_b);
  const accentA = teamAccentHex(match.team_a_short);
  const accentB = teamAccentHex(match.team_b_short);

  return (
    <Link
      to={`/matches/${match.id}`}
      className="card-interactive relative overflow-hidden p-5 flex flex-col justify-between gap-4 group hover:-translate-y-0.5"
    >
      {/* Subtle dual-team top accent hairline */}
      <div
        className="absolute inset-x-0 top-0 h-[3px] opacity-80 group-hover:opacity-100 transition"
        style={{
          background: `linear-gradient(90deg, ${accentA}, rgb(var(--kb-brand)), ${accentB})`,
        }}
      />

      <div className="flex items-start justify-between gap-2 pt-0.5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle truncate">
            {match.series_name || match.format} • {match.format}
          </p>
          <h3 className="text-sm font-display font-bold text-ink mt-0.5 line-clamp-1">
            {match.title}
          </h3>
        </div>
        {isLive ? (
          <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-rose-500/12 border border-rose-500/35 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-500">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse-live" />
            Live
          </span>
        ) : isCompleted ? (
          <span className="shrink-0 rounded-full bg-brand/12 border border-brand/35 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-text">
            Final
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-sky-500/12 border border-sky-500/35 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-300">
            Upcoming
          </span>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamBadge shortCode={match.team_a_short} size="sm" />
            <span className="font-semibold text-sm text-ink truncate">{match.team_a}</span>
          </div>
          {scoreA ? (
            <div className="text-right shrink-0 tabular-nums">
              <span className="font-display font-extrabold text-base text-ink">
                {scoreA.runs}
              </span>
              <span className="ml-1.5 font-mono text-[11px] text-ink-muted">
                ({scoreA.overs})
              </span>
            </div>
          ) : (
            <span className="font-mono text-xs text-ink-subtle shrink-0">Yet to bat</span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamBadge shortCode={match.team_b_short} size="sm" />
            <span className="font-semibold text-sm text-ink truncate">{match.team_b}</span>
          </div>
          {scoreB ? (
            <div className="text-right shrink-0 tabular-nums">
              <span className="font-display font-extrabold text-base text-ink">
                {scoreB.runs}
              </span>
              <span className="ml-1.5 font-mono text-[11px] text-ink-muted">
                ({scoreB.overs})
              </span>
            </div>
          ) : (
            <span className="font-mono text-xs text-ink-subtle shrink-0">Yet to bat</span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-line flex items-center justify-between gap-2 text-xs text-ink-muted">
        <div className="truncate flex items-center gap-1.5">
          {match.result_text ? (
            <span className="text-brand-text font-semibold truncate">
              {match.result_text}
            </span>
          ) : isLive && match.toss_info ? (
            <span className="truncate">{match.toss_info}</span>
          ) : match.start_time ? (
            <>
              <Calendar className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
              <span>{formatDateTime(match.start_time)}</span>
            </>
          ) : (
            <>
              <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
              <span className="truncate">{match.venue || "TBD"}</span>
            </>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-subtle group-hover:text-brand-text transition shrink-0">
          Open
          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition" />
        </span>
      </div>
    </Link>
  );
}
