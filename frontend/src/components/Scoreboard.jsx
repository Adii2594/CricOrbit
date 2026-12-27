import { Link } from "react-router-dom";
import { ArrowLeft, Radio, ShieldCheck, Trophy, Users } from "lucide-react";
import TeamBadge from "./TeamBadge";
import { ballBadgeClass, formatBallBadge } from "../utils/format";

export default function Scoreboard({
  match,
  scoreboard,
  lastBall,
  recentOvers = [],
  wsStatus = "live",
  flashSeq = null,
}) {
  if (!match) return null;

  const isLive = match.status === "live";
  const battingTeam = scoreboard?.batting_team || match.team_a;
  const bowlingTeam = scoreboard?.bowling_team || match.team_b;
  const battingShort =
    battingTeam === match.team_a ? match.team_a_short : match.team_b_short;
  const bowlingShort =
    bowlingTeam === match.team_a ? match.team_a_short : match.team_b_short;

  // Locate other innings score (e.g., 1st innings target score) if available
  const otherInn = match.innings_scores?.find(
    (i) => i.innings_number !== (scoreboard?.innings_number || match.current_innings)
  );
  const showOtherScore = otherInn && otherInn.status !== "not_started";

  const wsBadge =
    wsStatus === "live"
      ? {
          label: "WS Live",
          cls: "text-brand-text bg-brand/12 border-brand/35",
          dot: "bg-brand animate-pulse-live",
        }
      : wsStatus === "reconnecting"
      ? {
          label: "Reconnecting…",
          cls: "text-amber-600 dark:text-amber-300 bg-amber-500/12 border-amber-500/35",
          dot: "bg-amber-500 animate-pulse",
        }
      : {
          label: "Connecting…",
          cls: "text-ink-muted bg-elevated border-line",
          dot: "bg-ink-subtle",
        };

  return (
    <section
      className="hero-arena"
      aria-label="Live scoreboard"
    >
      {/* Subtle geometric floodlight mesh */}
      <div className="absolute inset-0 pitch-grid-bg opacity-55 pointer-events-none" />
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/15 blur-3xl pointer-events-none" />
      <div className="absolute -left-24 -bottom-24 h-64 w-64 rounded-full bg-sky-500/12 blur-3xl pointer-events-none" />

      <div className="relative p-5 sm:p-6 space-y-5">
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/80 backdrop-blur px-3 py-1 text-xs font-semibold text-ink-secondary hover:border-brand/50 hover:text-ink transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
            <span className="text-xs font-semibold text-ink-muted truncate hidden sm:inline">
              {match.title}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/40 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-rose-500">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse-live" />
                Live
              </span>
            ) : (
              <span className="rounded-full bg-elevated border border-line px-2.5 py-1 text-[10px] font-bold uppercase text-ink-muted">
                {match.status}
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/12 px-2.5 py-1 text-[10px] font-bold text-amber-600 dark:text-amber-300">
              <Trophy className="h-3 w-3" />
              {match.series_name || `${match.format} (${match.overs_limit} ov)`}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold ${wsBadge.cls}`}
            >
              <Radio className="h-3 w-3" />
              {wsBadge.label}
            </span>
          </div>
        </div>

        {/* Main Scoreboard Arena Grid */}
        <div
          key={flashSeq || "static"}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-4 items-center rounded-2xl border border-line/80 bg-surface/75 backdrop-blur-md p-4 sm:p-5 ${
            flashSeq ? "animate-flash-run" : ""
          }`}
        >
          {/* Left + Center: Team VS Team */}
          <div className="lg:col-span-8 flex flex-col sm:flex-row items-center justify-between gap-5">
            {/* Batting Team */}
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2 flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <TeamBadge shortCode={battingShort} size="lg" ring />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-brand-text">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                    Batting
                  </span>
                  <h2 className="font-display font-extrabold text-base sm:text-lg text-ink truncate">
                    {battingTeam}
                  </h2>
                </div>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span
                  data-testid="scoreboard-score"
                  className="text-4xl sm:text-5xl font-display font-extrabold text-ink tabular-nums tracking-tight leading-none"
                >
                  {scoreboard?.total_runs ?? 0}/{scoreboard?.total_wickets ?? 0}
                </span>
                <span
                  data-testid="scoreboard-overs"
                  className="text-base sm:text-lg font-mono font-bold text-brand-text tabular-nums"
                >
                  ({scoreboard?.overs_display ?? "0.0"} ov)
                </span>
              </div>
            </div>

            {/* VS Divider Emblem */}
            <div className="shrink-0 flex flex-col items-center justify-center">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-sky-500/20 to-amber-500/15 border border-line-strong flex items-center justify-center font-display font-extrabold text-sm text-ink shadow-inner">
                VS
              </div>
            </div>

            {/* Bowling / Opposition Team */}
            <div className="flex flex-col items-center sm:items-end text-center sm:text-right gap-2 flex-1 min-w-0">
              <div className="flex items-center gap-3 sm:flex-row-reverse">
                <TeamBadge shortCode={bowlingShort} size="lg" ring />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                    Bowling
                  </span>
                  <h2 className="font-display font-extrabold text-base sm:text-lg text-ink truncate">
                    {bowlingTeam}
                  </h2>
                </div>
              </div>
              {showOtherScore ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-display font-extrabold text-ink-secondary tabular-nums leading-none">
                    {otherInn.total_runs}/{otherInn.total_wickets}
                  </span>
                  <span className="text-sm font-mono font-semibold text-ink-muted tabular-nums">
                    ({otherInn.overs_display} ov)
                  </span>
                </div>
              ) : (
                <p className="text-xs font-medium text-ink-muted">
                  Innings {scoreboard?.innings_number || match.current_innings} •{" "}
                  {match.format} ({match.overs_limit} ov)
                </p>
              )}
            </div>
          </div>

          {/* Right Callout Box (Chase Status / Run Rate Pill) */}
          <div className="lg:col-span-4 rounded-2xl border border-brand/30 bg-inset/90 p-4 text-center space-y-2.5">
            {match.result_text ? (
              <>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                  Match Result
                </p>
                <p className="font-display font-extrabold text-base text-brand-text leading-snug">
                  {match.result_text}
                </p>
              </>
            ) : scoreboard?.target ? (
              <>
                <p className="text-xs font-semibold text-ink-secondary">
                  {battingTeam} need
                </p>
                <p className="font-display font-extrabold text-2xl text-brand-text tabular-nums leading-none">
                  {scoreboard.runs_needed} runs
                </p>
                <p className="text-xs text-ink-muted tabular-nums">
                  from <strong className="text-ink">{scoreboard.balls_remaining}</strong> balls • Target {scoreboard.target}
                </p>
              </>
            ) : (
              <>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                  1st Innings • Partnership
                </p>
                <p className="font-display font-extrabold text-2xl text-ink tabular-nums leading-none">
                  {scoreboard?.partnership_runs ?? 0}
                  <span className="text-sm font-mono font-semibold text-ink-muted ml-1">
                    ({scoreboard?.partnership_balls ?? 0}b)
                  </span>
                </p>
                {match.toss_info && (
                  <p className="text-[11px] text-ink-muted line-clamp-1">{match.toss_info}</p>
                )}
              </>
            )}

            <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand text-brand-ink px-3 py-1 text-xs font-extrabold tabular-nums shadow-sm">
                CRR{" "}
                <span data-testid="scoreboard-crr">
                  {Number(scoreboard?.run_rate ?? 0).toFixed(2)}
                </span>
              </span>
              {scoreboard?.required_run_rate !== null &&
              scoreboard?.required_run_rate !== undefined ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 border border-sky-500/35 text-sky-600 dark:text-sky-300 px-3 py-1 text-xs font-bold tabular-nums">
                  RRR {Number(scoreboard.required_run_rate).toFixed(2)}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-elevated border border-line text-ink-secondary px-2.5 py-1 text-xs font-semibold tabular-nums">
                  Extras {scoreboard?.extras_total ?? 0}
                </span>
              )}
              {lastBall && (
                <span
                  className={`inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-mono font-bold ${ballBadgeClass(
                    formatBallBadge(lastBall)
                  )}`}
                  title="Last delivery"
                >
                  {formatBallBadge(lastBall)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Crease & Recent Overs Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          <div className="rounded-xl border border-line bg-surface/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-brand/12 border border-brand/25 flex items-center justify-center shrink-0">
                <Users className="h-4 w-4 text-brand-text" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                  At the crease
                </p>
                <p className="font-semibold text-ink text-[13px]">
                  {scoreboard?.striker_name || "TBD"}
                  <span className="text-brand-text font-extrabold ml-0.5">*</span>
                  <span className="mx-2 text-line-strong">|</span>
                  <span className="text-ink-secondary font-medium">
                    {scoreboard?.non_striker_name || "TBD"}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-sky-500/12 border border-sky-500/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                  Bowling
                </p>
                <p className="font-semibold text-ink text-[13px]">
                  {scoreboard?.current_bowler || "TBD"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface/70 px-4 py-3 flex flex-col justify-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle mb-1.5">
              Recent Overs
            </p>
            {recentOvers.length === 0 ? (
              <p className="text-xs text-ink-muted">No deliveries bowled yet.</p>
            ) : (
              <div className="flex items-center gap-3 overflow-x-auto pb-0.5">
                {recentOvers.slice(0, 4).map((ov) => (
                  <div
                    key={`${ov.innings}-${ov.over_number}`}
                    className="flex items-center gap-1 shrink-0 pr-3 border-r border-line last:border-0"
                  >
                    <span className="text-[11px] font-mono font-semibold text-ink-subtle mr-0.5">
                      Ov {ov.over_number}:
                    </span>
                    {ov.balls.map((b, i) => (
                      <span
                        key={i}
                        className={`h-6 min-w-[24px] px-1 inline-flex items-center justify-center rounded-full border text-[10px] font-mono font-bold ${ballBadgeClass(
                          b
                        )}`}
                      >
                        {b}
                      </span>
                    ))}
                    <span className="text-[11px] font-mono font-bold text-brand-text ml-1 tabular-nums">
                      ({ov.runs})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
