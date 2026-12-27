import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Radio,
  RotateCcw,
} from "lucide-react";
import { formatBallBadge, formatOverBall } from "../utils/format";

const FIELDER_POSITIONS = [
  { x: 160, y: 24, label: "Long On" },
  { x: 95, y: 38, label: "Deep Midwicket" },
  { x: 225, y: 38, label: "Long Off" },
  { x: 56, y: 82, label: "Square Leg" },
  { x: 264, y: 82, label: "Point" },
  { x: 78, y: 138, label: "Fine Leg" },
  { x: 242, y: 138, label: "Third Man" },
  { x: 124, y: 66, label: "Midwicket" },
  { x: 196, y: 66, label: "Cover" },
];

/**
 * Original Live Tactical Pitch Radar — visualizes real delivery state,
 * innings phase, last ball outcome trajectory, and scoring mix from actual balls.
 * Includes an interactive Fullscreen Cricket Ground mode with Escape key support.
 */
export default function LivePitchRadar({
  scoreboard,
  lastBall,
  balls = [],
  match,
  isReplayMode = false,
  isReplayPlaying = false,
  canPrev = false,
  canNext = false,
  onPrevBall,
  onNextBall,
  onToggleReplayPlay,
  onReturnToLive,
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);
  const isLive = match?.status === "live";
  const badge = lastBall ? formatBallBadge(lastBall) : null;
  const runs = lastBall?.runs ?? 0;
  const isWicket = (lastBall?.wickets ?? 0) > 0;
  const isSix = runs >= 6 && !isWicket;
  const isFour = runs === 4 && !isWicket;

  const completedOvers = scoreboard?.completed_overs ?? 0;
  const oversLimit = match?.overs_limit || 20;
  const phase =
    completedOvers < Math.ceil(oversLimit * 0.3)
      ? "Powerplay"
      : completedOvers < Math.floor(oversLimit * 0.75)
      ? "Middle Overs"
      : "Death Overs";

  // Deterministic angle derived from ball seq so trajectories animate nicely per delivery
  const seed = ((lastBall?.seq || 1) * 53) % 360;
  const rad = ((seed - 90) * Math.PI) / 180;
  const reach = isWicket ? 12 : isSix ? 88 : isFour ? 76 : runs === 0 ? 18 : 34 + runs * 11;
  const endX = 160 + Math.cos(rad) * reach;
  const endY = 92 + Math.sin(rad) * (reach * 0.72);
  const strokeColor = isWicket
    ? "#fb7185"
    : isSix
    ? "#10d88a"
    : isFour
    ? "#38bdf8"
    : runs === 0
    ? "#94a3b8"
    : "#f5b027";

  // Real scoring mix breakdown from stored deliveries
  const inningsBalls = balls.filter(
    (b) => !scoreboard?.innings_number || b.innings === scoreboard.innings_number
  );
  const counts = inningsBalls.reduce(
    (acc, b) => {
      if (b.wickets > 0) acc.w += 1;
      else if (b.runs >= 6) acc.six += 1;
      else if (b.runs === 4) acc.four += 1;
      else if (b.runs === 0 && !b.extras) acc.dot += 1;
      else acc.rot += 1;
      return acc;
    },
    { dot: 0, rot: 0, four: 0, six: 0, w: 0 }
  );
  const total = Math.max(1, inningsBalls.length);

  const renderReplayControls = (compact = false) => {
    if (!balls.length) return null;
    return (
      <div
        className={`flex flex-wrap items-center justify-between gap-2 ${
          compact
            ? "px-4 py-2 border-b border-line bg-inset/70"
            : "px-3 py-1.5 rounded-xl bg-white/5 border border-white/10"
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevBall}
            disabled={!canPrev}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-elevated px-2 py-1 text-[11px] font-semibold text-ink hover:border-brand/50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            title="Previous Ball"
            aria-label="Previous Ball"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            onClick={onToggleReplayPlay}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-elevated px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-brand/50 transition"
            title={isReplayPlaying ? "Pause Replay" : "Play Replay"}
            aria-label={isReplayPlaying ? "Pause Replay" : "Play Replay"}
          >
            {isReplayPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 text-amber-400" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-brand-text" />
                Play
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onNextBall}
            disabled={!canNext}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-elevated px-2 py-1 text-[11px] font-semibold text-ink hover:border-brand/50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            title="Next Ball"
            aria-label="Next Ball"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {lastBall && (
            <span className="text-[11px] font-mono text-ink-muted">
              Over {formatOverBall(lastBall.over_number, lastBall.ball_number)} · #{lastBall.seq}
            </span>
          )}
          {isReplayMode && (
            <button
              type="button"
              onClick={onReturnToLive}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 border border-rose-500/40 px-2.5 py-1 text-[11px] font-bold text-rose-400 hover:bg-rose-500/30 transition"
              aria-label="Return to Live"
            >
              <RotateCcw className="h-3 w-3" />
              Return to Live
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="card-surface overflow-hidden">
      {/* Header strip */}
      <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isReplayMode
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/40"
                : isLive
                ? "bg-rose-500/15 text-rose-500 border border-rose-500/35"
                : "bg-elevated text-ink-muted border border-line"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isReplayMode
                  ? "bg-amber-400"
                  : isLive
                  ? "bg-rose-500 animate-pulse-live"
                  : "bg-ink-subtle"
              }`}
            />
            {isReplayMode ? "Replay Mode" : isLive ? "Live Pitch" : match?.status || "Pitch View"}
          </span>
          <span className="text-[11px] font-semibold text-ink-muted">{phase}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-ink-subtle">
            <Radio className="h-3 w-3 text-brand-text" />
            Inn {scoreboard?.innings_number || 1}
          </span>
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-elevated px-2 py-1 text-[11px] font-semibold text-ink hover:border-brand/50 hover:text-brand-text transition"
            title="Open Fullscreen Cricket Ground"
            aria-label="Open Fullscreen Cricket Ground"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Fullscreen</span>
          </button>
        </div>
      </div>

      {/* Overhead Stadium & Pitch SVG */}
      {renderReplayControls(true)}
      <div className="relative bg-gradient-to-b from-[#0b4b32] via-[#0d5c3d] to-[#083826] p-3 overflow-hidden">
        <svg
          viewBox="0 0 320 184"
          className="w-full h-44 rounded-xl shadow-inner"
          role="img"
          aria-label="Live cricket pitch radar showing last delivery trajectory"
        >
          <defs>
            <radialGradient id="kbFieldGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#1ca068" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#0f6c47" stopOpacity="1" />
              <stop offset="100%" stopColor="#08402a" stopOpacity="1" />
            </radialGradient>
            <pattern
              id="kbMow"
              width="18"
              height="18"
              patternUnits="userSpaceOnUse"
            >
              <rect width="9" height="18" fill="rgba(255,255,255,0.035)" />
            </pattern>
          </defs>

          {/* Outfield oval */}
          <ellipse cx="160" cy="92" rx="146" ry="82" fill="url(#kbFieldGlow)" />
          <ellipse cx="160" cy="92" rx="146" ry="82" fill="url(#kbMow)" />
          {/* Boundary rope */}
          <ellipse
            cx="160"
            cy="92"
            rx="136"
            ry="74"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          {/* 30-yard circle */}
          <ellipse
            cx="160"
            cy="92"
            rx="68"
            ry="40"
            fill="none"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          {/* 22-yard pitch strip */}
          <rect
            x="148"
            y="72"
            width="24"
            height="40"
            rx="3"
            fill="#d9c29c"
            opacity="0.92"
          />
          {/* Crease markings */}
          <line x1="150" y1="78" x2="170" y2="78" stroke="#ffffff" strokeWidth="1" opacity="0.85" />
          <line x1="150" y1="106" x2="170" y2="106" stroke="#ffffff" strokeWidth="1" opacity="0.85" />
          {/* Stumps */}
          <circle cx="157" cy="76" r="1.2" fill="#0f172a" />
          <circle cx="160" cy="76" r="1.2" fill="#0f172a" />
          <circle cx="163" cy="76" r="1.2" fill="#0f172a" />
          <circle cx="157" cy="108" r="1.2" fill="#0f172a" />
          <circle cx="160" cy="108" r="1.2" fill="#0f172a" />
          <circle cx="163" cy="108" r="1.2" fill="#0f172a" />

          {/* Delivery trajectory arc */}
          {lastBall && (
            <g>
              <line
                x1="160"
                y1="92"
                x2={endX}
                y2={endY}
                stroke={strokeColor}
                strokeWidth={isSix || isFour ? "3" : "2.2"}
                strokeLinecap="round"
                strokeDasharray={isWicket ? "3 3" : "none"}
              />
              <circle cx={endX} cy={endY} r="10" fill={strokeColor} opacity="0.22" />
              <circle
                cx={endX}
                cy={endY}
                r="5.2"
                fill={strokeColor}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </g>
          )}
        </svg>

        {/* Bottom HUD overlay */}
        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-emerald-200/80">
              Last Delivery
            </p>
            <p className="font-semibold text-white truncate">
              {lastBall
                ? `${lastBall.bowler_name || "Bowler"} → ${lastBall.batter_name || "Batter"}`
                : "Awaiting first ball"}
            </p>
          </div>
          {badge && (
            <span
              className="shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-extrabold text-slate-950 shadow"
              style={{ backgroundColor: strokeColor }}
            >
              {isSix ? "SIX!" : isFour ? "FOUR!" : isWicket ? "WICKET!" : badge}
            </span>
          )}
        </div>
      </div>

      {/* Real Scoring Mix bar */}
      <div className="p-4 space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-ink-secondary">Innings Ball Mix</span>
          <span className="font-mono text-ink-muted tabular-nums">
            {inningsBalls.length} balls
          </span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden flex bg-inset gap-[2px]">
          {counts.dot > 0 && (
            <div
              className="h-full bg-slate-400/70 transition-all"
              style={{ width: `${(counts.dot / total) * 100}%` }}
              title={`Dots: ${counts.dot}`}
            />
          )}
          {counts.rot > 0 && (
            <div
              className="h-full bg-amber-400 transition-all"
              style={{ width: `${(counts.rot / total) * 100}%` }}
              title={`1s-3s/Extras: ${counts.rot}`}
            />
          )}
          {counts.four > 0 && (
            <div
              className="h-full bg-sky-500 transition-all"
              style={{ width: `${(counts.four / total) * 100}%` }}
              title={`Fours: ${counts.four}`}
            />
          )}
          {counts.six > 0 && (
            <div
              className="h-full bg-brand transition-all"
              style={{ width: `${(counts.six / total) * 100}%` }}
              title={`Sixes: ${counts.six}`}
            />
          )}
          {counts.w > 0 && (
            <div
              className="h-full bg-rose-500 transition-all"
              style={{ width: `${(counts.w / total) * 100}%` }}
              title={`Wickets: ${counts.w}`}
            />
          )}
        </div>
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-ink-muted tabular-nums">
          <span className="flex items-center gap-1">
            <i className="h-1.5 w-1.5 rounded-full bg-slate-400" />
            {counts.dot} dot
          </span>
          <span className="flex items-center gap-1">
            <i className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            {counts.rot} 1–3
          </span>
          <span className="flex items-center gap-1">
            <i className="h-1.5 w-1.5 rounded-full bg-sky-500" />
            {counts.four} 4s
          </span>
          <span className="flex items-center gap-1">
            <i className="h-1.5 w-1.5 rounded-full bg-brand" />
            {counts.six} 6s
          </span>
          <span className="flex items-center gap-1">
            <i className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            {counts.w} W
          </span>
        </div>
      </div>

      {/* Fullscreen Cricket Ground Overlay */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-[#050b14]/98 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-fade-up"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen Cricket Ground"
        >
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${
                  isReplayMode
                    ? "bg-amber-500/20 border border-amber-500/40 text-amber-300"
                    : "bg-rose-500/20 border border-rose-500/40 text-rose-400"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isReplayMode ? "bg-amber-400" : "bg-rose-500 animate-pulse-live"
                  }`}
                />
                {isReplayMode ? "Replay Mode" : isLive ? "Live Ground" : match?.status || "Ground View"}
              </span>
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-white">
                  {match?.title || "Live Match"}
                </h2>
                <p className="text-xs text-slate-400">
                  {scoreboard?.batting_team || match?.team_a}{" "}
                  <span className="font-mono font-bold text-lime-400">
                    {scoreboard?.total_runs ?? 0}/{scoreboard?.total_wickets ?? 0}
                  </span>{" "}
                  ({scoreboard?.overs_display ?? "0.0"} ov) · CRR{" "}
                  <span className="font-mono text-sky-400">
                    {Number(scoreboard?.run_rate ?? 0).toFixed(2)}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {renderReplayControls(false)}
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition"
                aria-label="Exit Fullscreen"
              >
                <Minimize2 className="h-4 w-4" />
                Exit Fullscreen
                <span className="hidden sm:inline text-[10px] text-slate-300 font-mono">(Esc)</span>
              </button>
            </div>
          </div>

          {/* Center Interactive Cricket Ground */}
          <div className="flex-1 flex items-center justify-center min-h-0 py-3">
            <svg
              viewBox="0 0 320 184"
              className="w-full h-full max-h-[70vh] max-w-5xl rounded-2xl border border-white/10 bg-[#073624] shadow-2xl"
              role="img"
              aria-label="Fullscreen cricket ground with striker, non-striker, bowler, and fielders"
            >
              <defs>
                <radialGradient id="kbFsField" cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="#1ca068" stopOpacity="0.95" />
                  <stop offset="65%" stopColor="#0f6c47" stopOpacity="1" />
                  <stop offset="100%" stopColor="#08402a" stopOpacity="1" />
                </radialGradient>
              </defs>

              <ellipse cx="160" cy="92" rx="146" ry="84" fill="url(#kbFsField)" />
              <ellipse
                cx="160"
                cy="92"
                rx="140"
                ry="78"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.6"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <ellipse
                cx="160"
                cy="92"
                rx="78"
                ry="48"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.3"
                strokeWidth="1"
              />

              {/* Pitch */}
              <rect
                x="151"
                y="62"
                width="18"
                height="60"
                rx="2"
                fill="#d8b982"
                stroke="#a6844b"
                strokeWidth="0.9"
              />
              <line x1="149" y1="71" x2="171" y2="71" stroke="#fff" strokeWidth="0.8" />
              <line x1="149" y1="113" x2="171" y2="113" stroke="#fff" strokeWidth="0.8" />

              {/* Fielders */}
              {FIELDER_POSITIONS.map((f) => (
                <g key={f.label}>
                  <circle cx={f.x} cy={f.y} r="3.2" fill="#38bdf8" stroke="#0f172a" strokeWidth="0.8" />
                  <text
                    x={f.x}
                    y={f.y + 7.5}
                    textAnchor="middle"
                    fontSize="4.2"
                    fill="#e2e8f0"
                    opacity="0.85"
                  >
                    {f.label}
                  </text>
                </g>
              ))}

              {/* Striker */}
              <circle cx="160" cy="70" r="3.8" fill="#a3e635" stroke="#0f172a" strokeWidth="0.9" />
              <text x="160" y="63.5" textAnchor="middle" fontSize="4.8" fontWeight="bold" fill="#ecfccb">
                {scoreboard?.striker_name || "Striker"} *
              </text>

              {/* Non-Striker */}
              <circle cx="155" cy="112" r="3.4" fill="#facc15" stroke="#0f172a" strokeWidth="0.9" />
              <text x="145" y="114" textAnchor="end" fontSize="4.5" fill="#fef08a">
                {scoreboard?.non_striker_name || "Non-Striker"}
              </text>

              {/* Bowler */}
              <circle cx="164" cy="122" r="3.6" fill="#fb7185" stroke="#0f172a" strokeWidth="0.9" />
              <text x="164" y="131" textAnchor="middle" fontSize="4.5" fill="#fecdd3">
                {scoreboard?.current_bowler || "Bowler"}
              </text>

              {/* Animated Ball Trajectory */}
              {lastBall && (
                <g key={lastBall.seq}>
                  <line
                    x1="160"
                    y1="72"
                    x2={endX}
                    y2={endY}
                    stroke={strokeColor}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx={endX} cy={endY} r="4.5" fill={strokeColor} />
                </g>
              )}
            </svg>
          </div>

          {/* Bottom Match Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-white/10 pt-3 text-xs">
            <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Striker</div>
              <div className="font-semibold text-lime-400 truncate">
                {scoreboard?.striker_name || "—"} *
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Non-Striker</div>
              <div className="font-semibold text-white truncate">
                {scoreboard?.non_striker_name || "—"}
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Bowler</div>
              <div className="font-semibold text-rose-300 truncate">
                {scoreboard?.current_bowler || "—"}
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Last Ball</div>
              <div className="font-mono font-bold text-sky-400">
                {badge ? badge.label : "Waiting for delivery"}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
