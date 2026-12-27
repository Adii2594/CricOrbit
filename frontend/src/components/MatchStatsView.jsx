import { BarChart3, Flame, TrendingUp } from "lucide-react";

/**
 * Real-data SVG Analytics computed strictly from live balls & recent overs.
 */
export default function MatchStatsView({ balls = [], scoreboard, battingCard = [], bowlingCard = [] }) {
  const inningsNum = scoreboard?.innings_number || 1;
  const innBalls = balls.filter((b) => b.innings === inningsNum);

  // Group deliveries by over_number ascending
  const overMap = new Map();
  innBalls.forEach((b) => {
    const ov = b.over_number || 1;
    const prev = overMap.get(ov) || { over: ov, runs: 0, wickets: 0, fours: 0, sixes: 0 };
    prev.runs += (b.runs || 0) + (b.extras || 0);
    prev.wickets += b.wickets || 0;
    if (b.runs === 4) prev.fours += 1;
    if (b.runs >= 6) prev.sixes += 1;
    overMap.set(ov, prev);
  });

  const overRows = Array.from(overMap.values()).sort((a, b) => a.over - b.over);
  const maxOverRuns = Math.max(12, ...overRows.map((o) => o.runs));

  // Cumulative worm points
  let running = 0;
  const wormPoints = overRows.map((o) => {
    running += o.runs;
    return { over: o.over, total: running, wickets: o.wickets };
  });
  const maxTotal = Math.max(20, running);

  // Boundary & dot metrics
  const totalFours = innBalls.filter((b) => b.runs === 4).length;
  const totalSixes = innBalls.filter((b) => b.runs >= 6).length;
  const totalDots = innBalls.filter((b) => (b.runs || 0) === 0 && !(b.extras || 0)).length;
  const boundaryRuns = totalFours * 4 + totalSixes * 6;
  const totalRuns = scoreboard?.total_runs || running || 0;
  const boundaryPct = totalRuns > 0 ? Math.round((boundaryRuns / totalRuns) * 100) : 0;
  const dotPct = innBalls.length > 0 ? Math.round((totalDots / innBalls.length) * 100) : 0;

  const topScorer = [...battingCard].sort((a, b) => b.runs - a.runs)[0];
  const topBowler = [...bowlingCard].sort((a, b) => b.wickets - a.wickets || a.economy - b.economy)[0];

  const wormW = 480;
  const wormH = 160;
  const wormPad = 24;
  const toX = (idx) =>
    wormPoints.length <= 1
      ? wormPad
      : wormPad + (idx / (wormPoints.length - 1)) * (wormW - wormPad * 2);
  const toY = (val) => wormH - wormPad - (val / maxTotal) * (wormH - wormPad * 2);
  const linePath = wormPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(p.total).toFixed(1)}`)
    .join(" ");
  const areaPath =
    wormPoints.length > 0
      ? `${linePath} L ${toX(wormPoints.length - 1).toFixed(1)} ${wormH - wormPad} L ${toX(0).toFixed(1)} ${wormH - wormPad} Z`
      : "";

  return (
    <div className="space-y-5">
      {/* KPI Stat Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {[
          { label: "Boundary Runs", value: `${boundaryPct}%`, sub: `${boundaryRuns} of ${totalRuns}`, tone: "text-brand-text" },
          { label: "Fours / Sixes", value: `${totalFours} / ${totalSixes}`, sub: "Innings boundaries", tone: "text-sky-600 dark:text-sky-400" },
          { label: "Dot Ball %", value: `${dotPct}%`, sub: `${totalDots} dot deliveries`, tone: "text-amber-600 dark:text-amber-400" },
          { label: "Extras", value: scoreboard?.extras_total ?? 0, sub: "WD / NB / B / LB", tone: "text-violet-600 dark:text-violet-400" },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              {kpi.label}
            </p>
            <p className={`font-display font-extrabold text-2xl tabular-nums mt-1 ${kpi.tone}`}>
              {kpi.value}
            </p>
            <p className="text-[11px] text-ink-muted mt-0.5">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Runs per Over (Manhattan) */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-brand-text" />
            <h3 className="font-display font-bold text-base text-ink">
              Runs per Over (Manhattan)
            </h3>
          </div>
          <span className="text-xs font-mono text-ink-muted">
            Innings {inningsNum}
          </span>
        </div>

        {overRows.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink-muted">
            Waiting for deliveries to build over-by-over analytics.
          </p>
        ) : (
          <div className="flex items-end gap-2 h-44 overflow-x-auto pb-2 pt-4 px-1">
            {overRows.map((ov) => {
              const heightPct = Math.max(8, (ov.runs / maxOverRuns) * 100);
              return (
                <div
                  key={ov.over}
                  className="flex flex-col items-center gap-1.5 min-w-[30px] flex-1 h-full justify-end"
                >
                  <span className="text-[10px] font-mono font-bold text-ink tabular-nums">
                    {ov.runs}
                  </span>
                  <div className="w-full max-w-[30px] relative flex items-end h-[112px]">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-500 ${
                        ov.wickets > 0
                          ? "bg-gradient-to-t from-rose-600 to-rose-400"
                          : ov.runs >= 11
                          ? "bg-gradient-to-t from-emerald-600 to-brand"
                          : "bg-gradient-to-t from-sky-600 to-sky-400"
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`Over ${ov.over}: ${ov.runs} runs, ${ov.wickets} wicket(s)`}
                    />
                    {ov.wickets > 0 && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center shadow">
                        W
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-ink-subtle tabular-nums">
                    {ov.over}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cumulative Run Worm */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-sky-500" />
            <h3 className="font-display font-bold text-base text-ink">
              Innings Momentum Worm
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-brand-text tabular-nums">
            {totalRuns} runs
          </span>
        </div>

        {wormPoints.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-muted">
            Momentum chart activates once the first over starts.
          </p>
        ) : (
          <svg
            viewBox={`0 0 ${wormW} ${wormH}`}
            className="w-full h-44 overflow-visible"
            role="img"
            aria-label="Cumulative run progression chart"
          >
            <defs>
              <linearGradient id="kbWormFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(var(--kb-brand))" stopOpacity="0.32" />
                <stop offset="100%" stopColor="rgb(var(--kb-brand))" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = wormH - wormPad - t * (wormH - wormPad * 2);
              return (
                <line
                  key={t}
                  x1={wormPad}
                  y1={y}
                  x2={wormW - wormPad}
                  y2={y}
                  stroke="rgb(var(--kb-line))"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              );
            })}
            <path d={areaPath} fill="url(#kbWormFill)" />
            <path
              d={linePath}
              fill="none"
              stroke="rgb(var(--kb-brand))"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {wormPoints.map((p, i) => (
              <g key={p.over}>
                <circle
                  cx={toX(i)}
                  cy={toY(p.total)}
                  r={p.wickets > 0 ? 5.5 : 3.5}
                  fill={p.wickets > 0 ? "#fb7185" : "rgb(var(--kb-brand))"}
                  stroke="rgb(var(--kb-surface))"
                  strokeWidth="2"
                />
              </g>
            ))}
          </svg>
        )}
      </div>

      {/* Top Performers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card-surface p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle flex items-center gap-1">
              <Flame className="h-3 w-3 text-amber-500" />
              Top Batter
            </p>
            <p className="font-display font-bold text-base text-ink mt-1">
              {topScorer?.name || "—"}
            </p>
            <p className="text-xs text-ink-muted">
              {topScorer ? `${topScorer.fours}×4 • ${topScorer.sixes}×6 • SR ${topScorer.strike_rate}` : "No data yet"}
            </p>
          </div>
          <span className="font-display font-extrabold text-2xl text-brand-text tabular-nums">
            {topScorer ? `${topScorer.runs}(${topScorer.balls})` : "—"}
          </span>
        </div>

        <div className="card-surface p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
              Lead Bowler
            </p>
            <p className="font-display font-bold text-base text-ink mt-1">
              {topBowler?.name || "—"}
            </p>
            <p className="text-xs text-ink-muted">
              {topBowler ? `${topBowler.overs_display} ov • Econ ${topBowler.economy}` : "No data yet"}
            </p>
          </div>
          <span className="font-display font-extrabold text-2xl text-rose-500 tabular-nums">
            {topBowler ? `${topBowler.wickets}/${topBowler.runs_conceded}` : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
