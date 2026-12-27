import { useState } from "react";
import { Sparkles } from "lucide-react";
import { ballBadgeClass, formatBallBadge, formatOverBall, formatTime } from "../utils/format";
import { overSummaries } from "../utils/matchStats";

const FILTERS = {
  All: () => true,
  Wickets: (b) => b.wickets > 0,
  Boundaries: (b) => b.runs === 4 || b.runs === 6,
  Extras: (b) => Boolean(b.extra_type),
};

export default function CommentaryFeed({ balls = [], limit }) {
  const [filter, setFilter] = useState("All");
  const [over, setOver] = useState("");
  const latest = balls.reduce((max, b) => Math.max(max, b.seq), 0);
  const all = overSummaries(balls).reverse();
  let overs = all
    .filter((o) => !over || o.key === over)
    .map((o) => ({ ...o, shown: o.balls.filter(FILTERS[filter]).reverse() }))
    .filter((o) => o.shown.length);
  if (limit) overs = overs.slice(0, limit);

  return (
    <section className="rounded-2xl border border-blue-900/70 bg-[#08163a] p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">{limit ? "Latest commentary" : "Ball-by-ball commentary"}</h3>
        {!limit && (
          <div className="flex flex-wrap gap-1">
            {Object.keys(FILTERS).map((f) => (
              <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
                className={`rounded-full border px-3 py-1 text-xs ${filter === f ? "border-cyan-400 bg-blue-600" : "border-blue-800 text-slate-300"}`}>{f}</button>
            ))}
            <select value={over} onChange={(e) => setOver(e.target.value)} aria-label="Jump to over"
              className="rounded-full border border-blue-800 bg-blue-950 px-2 py-1 text-xs">
              <option value="">All overs</option>
              {all.map((o) => <option key={o.key} value={o.key}>Innings {o.innings}, over {o.over}</option>)}
            </select>
          </div>
        )}
      </div>

      {overs.length === 0 && (
        <p className="py-4 text-sm text-slate-400">{balls.length ? "No deliveries match this filter." : "Waiting for the first ball."}</p>
      )}
      {overs.map((o) => (
        <div key={o.key} className="mt-3">
          <p className="flex justify-between gap-2 rounded-lg bg-blue-950 px-3 py-1.5 text-xs font-semibold">
            <span>Innings {o.innings} • Over {o.over} • {o.bowlers.join(", ")}</span>
            <span className="text-cyan-300">{o.runs} runs, {o.wickets} wkt</span>
          </p>
          <ul>
            {o.shown.map((b) => (
              <li key={b.seq} className={`flex gap-3 border-b border-blue-900/40 px-1 py-2.5 text-sm ${b.seq === latest ? "animate-slide-in rounded-lg bg-blue-900/30" : ""}`}>
                <span className="flex w-10 shrink-0 flex-col items-center gap-1">
                  <b className="text-xs tabular-nums">{formatOverBall(b.over_number, b.ball_number)}</b>
                  <span className={`grid h-7 min-w-[28px] place-items-center rounded-full border px-1 text-xs font-bold ${ballBadgeClass(formatBallBadge(b))}`}>{formatBallBadge(b)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    {b.bowler_name} to {b.batter_name}
                    {b.commentary_source === "ai" && <span className="flex items-center gap-1 text-purple-300"><Sparkles className="h-3 w-3" />AI</span>}
                    <span className="ml-auto">{formatTime(b.created_at)}</span>
                  </span>
                  <span className="block break-words">{b.commentary}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
