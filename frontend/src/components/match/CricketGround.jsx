import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { ballBadgeClass, formatBallBadge, formatOverBall } from "../../utils/format";

// Generic field placing for illustration; the data has no fielder positions.
const FIELD = [
  [200, 318, "Keeper"], [232, 312, "Slip"], [296, 262, "Point"], [322, 170, "Cover"],
  [292, 70, "Long off"], [108, 70, "Long on"], [78, 170, "Mid wicket"], [104, 262, "Square leg"],
  [92, 320, "Fine leg"],
];
// Shot directions are illustrative too: picked from seq so a replayed ball looks the same.
const SHOTS = [[370, 230], [355, 105], [270, 32], [130, 32], [45, 105], [30, 230], [85, 345], [315, 345]];

export function deliveryResult(ball) {
  if (!ball) return "Waiting for the first ball";
  if (ball.wickets > 0) return "WICKET";
  if (ball.extra_type === "wide") return "WIDE";
  if (ball.extra_type === "no_ball") return "NO BALL";
  if (ball.runs === 6) return "SIX";
  if (ball.runs === 4) return "FOUR";
  if (ball.extra_type) return `${ball.extras} ${ball.extra_type.replace("_", " ")}`;
  return ball.runs === 0 ? "Dot ball" : `${ball.runs} run${ball.runs > 1 ? "s" : ""}`;
}

function shotTarget(ball) {
  if (ball.wickets > 0) return null;
  if (ball.extra_type === "wide") return [232, 322];
  const reach = ball.runs >= 4 ? 1 : ball.runs > 0 ? 0.25 + ball.runs * 0.13 : 0;
  if (!reach) return null;
  const [x, y] = SHOTS[ball.seq % SHOTS.length];
  return [200 + (x - 200) * reach, 260 + (y - 260) * reach];
}

export default function CricketGround({ lastBall, scoreboard, recentBalls = [], live = false }) {
  const boxRef = useRef(null);
  const [full, setFull] = useState(false);

  const exit = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    setFull(false);
  }, []);

  const enter = () => {
    setFull(true); // CSS overlay covers browsers without element fullscreen (iPhone Safari)
    boxRef.current?.requestFullscreen?.().catch(() => {});
  };

  useEffect(() => {
    if (!full) return undefined;
    const onKey = (e) => e.key === "Escape" && exit();
    const onChange = () => !document.fullscreenElement && setFull(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onChange);
    };
  }, [full, exit]);

  const result = deliveryResult(lastBall);
  const wicket = lastBall?.wickets > 0;
  const boundary = !wicket && (lastBall?.runs === 4 || lastBall?.runs === 6);
  const shot = lastBall && shotTarget(lastBall);
  const bowler = lastBall?.bowler_name || scoreboard?.current_bowler || "Bowler";
  const striker = scoreboard?.striker_name || "Striker";
  const nonStriker = scoreboard?.non_striker_name || "Non-striker";
  const thisOver = lastBall
    ? recentBalls.filter((b) => b.innings === lastBall.innings && b.over_number === lastBall.over_number)
    : [];

  return (
    <div
      ref={boxRef}
      role={full ? "dialog" : "region"}
      aria-label="Cricket ground"
      className={
        full
          ? "fixed inset-0 z-[100] flex flex-col bg-[#040b22] p-3 sm:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          : "relative flex flex-col rounded-2xl border border-blue-700/60 bg-[#08163a] p-3"
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {full && scoreboard ? (
            <>
              <p className="text-2xl sm:text-4xl font-black tabular-nums">
                {scoreboard.batting_team} {scoreboard.total_runs}/{scoreboard.total_wickets}
                <span className="ml-2 text-base sm:text-xl text-cyan-300">({scoreboard.overs_display} ov)</span>
              </p>
              <p className="text-sm text-slate-300">
                CRR {scoreboard.run_rate}
                {scoreboard.runs_needed != null && ` • Need ${scoreboard.runs_needed} from ${scoreboard.balls_remaining} balls`}
              </p>
            </>
          ) : (
            <h3 className="font-bold">
              Ground view {live && <span className="ml-1 rounded bg-red-600 px-2 py-0.5 text-[10px]">LIVE</span>}
            </h3>
          )}
        </div>
        <button
          type="button"
          onClick={full ? exit : enter}
          aria-label={full ? "Exit fullscreen" : "View ground in fullscreen"}
          className="flex shrink-0 items-center gap-2 rounded-lg border border-blue-500/60 bg-blue-950 p-2 text-sm hover:border-cyan-300"
        >
          {full ? <><Minimize2 className="h-5 w-5" /> Exit</> : <Maximize2 className="h-5 w-5" />}
        </button>
      </div>

      <div className={full ? "relative min-h-0 flex-1" : "relative mt-2 aspect-square w-full"}>
        <svg viewBox="0 0 400 380" className="h-full w-full" role="img"
          aria-label={`${bowler} to ${lastBall?.batter_name || striker}: ${result}`}>
          <ellipse cx="200" cy="190" rx="192" ry="184" fill="#14532d" />
          <ellipse cx="200" cy="190" rx="180" ry="172" fill="#1c6b39" stroke="#e2e8f0" strokeWidth="2" />
          <ellipse cx="200" cy="190" rx="105" ry="118" fill="#23803f" stroke="#ffffff66" strokeDasharray="5 6" />
          <rect x="181" y="102" width="38" height="180" rx="3" fill="#c9a873" />
          <path d="M175 128H225 M175 256H225" stroke="#fff" strokeWidth="2" />
          {[112, 272].map((y) => (
            <g key={y} stroke={wicket && y === 272 ? "#ef4444" : "#fff"} strokeWidth="3">
              {[193, 200, 207].map((x) => <line key={x} x1={x} x2={x} y1={y - 6} y2={y + 6} />)}
            </g>
          ))}
          {FIELD.map(([x, y, name]) => (
            <g key={name}>
              <circle cx={x} cy={y} r="6" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="2" />
              <text x={x} y={y + 18} textAnchor="middle" fontSize="9" fill="#dcfce7">{name}</text>
            </g>
          ))}
          {[[200, 90, "#a855f7", bowler], [188, 260, "#22d3ee", `${striker} *`], [214, 130, "#3b82f6", nonStriker]].map(
            ([x, y, colour, name], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="8" fill={colour} stroke="#fff" strokeWidth="2" />
                <text x={i === 1 ? x - 14 : x + 14} y={y + 4} textAnchor={i === 1 ? "end" : "start"}
                  fontSize="11" fontWeight="700" fill="#fff" stroke="#052e16" strokeWidth="3" paintOrder="stroke">{name}</text>
              </g>
            )
          )}

          {lastBall && (
            // keyed by seq so each new delivery replays the animation exactly once
            <g key={lastBall.seq}>
              {boundary && (
                <ellipse className="kb-boundary" cx="200" cy="190" rx="180" ry="172" fill="none"
                  stroke={lastBall.runs === 6 ? "#c084fc" : "#22d3ee"} strokeWidth="9" />
              )}
              {wicket && <circle className="kb-wicket" cx="200" cy="272" r="34" fill="#ef4444" />}
              <circle className={shot ? "kb-ball kb-ball-shot" : "kb-ball"} cx="200" cy="100" r="5" fill="#fff"
                stroke="#b91c1c" strokeWidth="2.5"
                style={{
                  "--hit-y": "160px",
                  "--end-x": `${(shot ? shot[0] : 200) - 200}px`,
                  "--end-y": `${(shot ? shot[1] : wicket ? 272 : 260) - 100}px`,
                }} />
              <text key="result" className="kb-result" x="200" y="200" textAnchor="middle" fontSize={full ? 30 : 26}
                fontWeight="900" fill={wicket ? "#fecaca" : "#fff"} stroke="#020617" strokeWidth="5" paintOrder="stroke">
                {result}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div aria-live="polite" className="mt-2 rounded-xl bg-blue-950/80 p-2.5 text-sm">
        {lastBall ? (
          <>
            <p><b className="tabular-nums">{formatOverBall(lastBall.over_number, lastBall.ball_number)}</b> {bowler} to {lastBall.batter_name}: <b className="text-cyan-300">{result}</b></p>
            {full && <p className="mt-1 text-slate-300">{lastBall.commentary}</p>}
          </>
        ) : <p className="text-slate-400">{result}</p>}
        {thisOver.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400">Over {lastBall.over_number}</span>
            {thisOver.map((b) => (
              <span key={b.seq} className={`grid h-7 min-w-[28px] place-items-center rounded-full border px-1 text-xs font-bold ${ballBadgeClass(formatBallBadge(b))}`}>{formatBallBadge(b)}</span>
            ))}
          </div>
        )}
        <p className="mt-1 text-[11px] text-slate-500">Field placing and shot direction are illustrative.</p>
      </div>
    </div>
  );
}
