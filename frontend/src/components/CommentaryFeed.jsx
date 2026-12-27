import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";
import {
  ballBadgeClass,
  formatBallBadge,
  formatOverBall,
  formatTime,
} from "../utils/format";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "boundaries", label: "4s & 6s" },
  { id: "wickets", label: "Wickets" },
  { id: "ai", label: "AI" },
];

export default function CommentaryFeed({
  balls = [],
  loading = false,
  maxHeight = "max-h-[460px]",
  selectedBallSeq = null,
  onSelectBall,
}) {
  const [autoScroll, setAutoScroll] = useState(true);
  const [filter, setFilter] = useState("all");
  const topRef = useRef(null);

  const ordered = useMemo(() => {
    const sorted = [...balls].sort((a, b) => b.seq - a.seq);
    if (filter === "boundaries") return sorted.filter((b) => (b.runs ?? 0) >= 4);
    if (filter === "wickets") return sorted.filter((b) => (b.wickets ?? 0) > 0);
    if (filter === "ai") return sorted.filter((b) => b.commentary_source === "ai");
    return sorted;
  }, [balls, filter]);

  useEffect(() => {
    if (autoScroll && topRef.current) {
      topRef.current.scrollTop = 0;
    }
  }, [balls.length, autoScroll]);

  return (
    <div className="card-surface flex flex-col overflow-hidden">
      <div className="px-5 py-3.5 border-b border-line flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h2 className="font-display font-bold text-base text-ink flex items-center gap-2">
            Ball-by-Ball Commentary
          </h2>
          <p className="text-[11px] text-ink-muted">
            {balls.length} deliveries • newest first
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-inset p-0.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  filter === f.id
                    ? "bg-surface text-ink shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAutoScroll((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
              autoScroll
                ? "border-brand/40 bg-brand/12 text-brand-text"
                : "border-line bg-elevated text-ink-muted"
            }`}
            aria-pressed={autoScroll}
          >
            {autoScroll ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            Auto {autoScroll ? "On" : "Off"}
          </button>
        </div>
      </div>

      <div
        ref={topRef}
        className={`flex-1 overflow-y-auto ${maxHeight}`}
        role="log"
        aria-live="polite"
      >
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 bg-inset rounded-xl animate-pulse" />
            ))}
          </div>
        ) : ordered.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-muted">
            {balls.length === 0
              ? "Waiting for the first delivery… Commentary will appear here live."
              : "No deliveries match this filter yet."}
          </div>
        ) : (
          <div className="relative px-5 py-2 divide-y divide-line/60">
            {/* Vertical broadcast timeline line */}
            <div
              className="pointer-events-none absolute top-4 bottom-4 left-[82px] w-px bg-gradient-to-b from-brand/50 via-line to-transparent"
              aria-hidden="true"
            />
            {ordered.map((ball, idx) => {
              const badge = formatBallBadge(ball);
              const isSelected = selectedBallSeq === ball.seq;
              return (
                <article
                  key={`${ball.match_id}-${ball.seq}`}
                  onClick={() => onSelectBall && onSelectBall(ball)}
                  onKeyDown={(e) => {
                    if (onSelectBall && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      onSelectBall(ball);
                    }
                  }}
                  role={onSelectBall ? "button" : undefined}
                  tabIndex={onSelectBall ? 0 : undefined}
                  aria-pressed={onSelectBall ? isSelected : undefined}
                  className={`relative py-3.5 px-2 -mx-2 flex items-start gap-3.5 transition rounded-lg ${
                    onSelectBall ? "cursor-pointer hover:bg-elevated/70" : ""
                  } ${
                    isSelected
                      ? "bg-amber-500/10 ring-1 ring-amber-500/40"
                      : idx === 0 && filter === "all"
                      ? "animate-slide-in"
                      : ""
                  }`}
                >
                  <span className="w-10 pt-1.5 font-mono text-xs font-bold text-ink-muted tabular-nums text-right shrink-0">
                    {formatOverBall(ball.over_number, ball.ball_number)}
                  </span>

                  <span
                    className={`relative z-10 h-7 min-w-[28px] px-1.5 inline-flex items-center justify-center rounded-full border text-[11px] font-mono font-extrabold shrink-0 ${ballBadgeClass(
                      badge
                    )}`}
                  >
                    {badge}
                  </span>

                  <div className="flex-1 min-w-0">
                    <p className="text-[13.5px] text-ink leading-relaxed font-medium">
                      {ball.commentary}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-subtle mt-1">
                      <span className="font-mono">#{ball.seq}</span>
                      <span>Inn {ball.innings}</span>
                      {ball.bowler_name && ball.batter_name && (
                        <span className="text-ink-muted font-medium">
                          {ball.bowler_name} → {ball.batter_name}
                        </span>
                      )}
                      {ball.commentary_source === "ai" && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/12 border border-violet-500/30 px-1.5 py-0.5 text-[10px] font-bold text-violet-600 dark:text-violet-300">
                          <Sparkles className="h-2.5 w-2.5" />
                          AI
                        </span>
                      )}
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">
                          Replaying
                        </span>
                      )}
                      <span className="ml-auto tabular-nums">
                        {formatTime(ball.created_at)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
