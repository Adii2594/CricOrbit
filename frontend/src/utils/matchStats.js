// Pure match statistics, derived only from stored ball events.
// Scoring rules mirror backend/app/services/scoreboard.py.

const isByes = (b) => b.extra_type === "bye" || b.extra_type === "leg_bye";
export const ballTotal = (b) => (b.runs || 0) + (b.extras || 0);
const bowlerRuns = (b) => (isByes(b) ? b.runs : ballTotal(b));
export const oversText = (legal) => `${Math.floor(legal / 6)}.${legal % 6}`;
const rate = (runs, balls) => (balls > 0 ? Math.round((runs * 600) / balls) / 100 : 0);

/** Adds a live ball once. An innings number going backwards means the demo match restarted. */
export function mergeBall(balls, ball) {
  if (balls.some((b) => b.seq === ball.seq)) return balls;
  const last = balls[balls.length - 1];
  if (last && ball.seq > last.seq && ball.innings < last.innings) return [ball];
  return [...balls, ball].sort((a, b) => a.seq - b.seq);
}

export function battingCard(balls) {
  const rows = new Map();
  const row = (name) => {
    if (!rows.has(name)) rows.set(name, { name, runs: 0, balls: 0, fours: 0, sixes: 0, out: null });
    return rows.get(name);
  };
  for (const b of balls) {
    if (b.batter_name) {
      const r = row(b.batter_name);
      if (!isByes(b) && b.extra_type !== "wide") {
        r.runs += b.runs;
        if (b.runs === 4) r.fours += 1;
        if (b.runs === 6) r.sixes += 1;
      }
      if (b.extra_type !== "wide") r.balls += 1;
    }
    if (b.non_striker_name) row(b.non_striker_name);
    if (b.wickets > 0) {
      const name = b.wicket_player || b.batter_name;
      if (name) {
        const kind = b.wicket_kind || "out";
        row(name).out = kind.toLowerCase() === "run out" ? "run out" : `${kind} b ${b.bowler_name || "—"}`;
      }
    }
  }
  return [...rows.values()].map((r) => ({
    ...r,
    strikeRate: r.balls ? Math.round((r.runs * 1000) / r.balls) / 10 : 0,
  }));
}

export function overSummaries(balls) {
  const map = new Map();
  for (const b of balls) {
    const key = `${b.innings}-${b.over_number}`;
    if (!map.has(key))
      map.set(key, { key, innings: b.innings, over: b.over_number, runs: 0, wickets: 0, legal: 0, balls: [], bowlers: [] });
    const o = map.get(key);
    o.runs += ballTotal(b);
    o.wickets += b.wickets;
    if (b.is_legal) o.legal += 1;
    o.balls.push(b);
    if (b.bowler_name && !o.bowlers.includes(b.bowler_name)) o.bowlers.push(b.bowler_name);
  }
  return [...map.values()].sort((a, b) => a.innings - b.innings || a.over - b.over);
}

export function bowlingCard(balls) {
  const rows = new Map();
  for (const b of balls) {
    if (!b.bowler_name) continue;
    if (!rows.has(b.bowler_name))
      rows.set(b.bowler_name, { name: b.bowler_name, legal: 0, runs: 0, wickets: 0, maidens: 0 });
    const r = rows.get(b.bowler_name);
    if (b.is_legal) r.legal += 1;
    r.runs += bowlerRuns(b);
    if (b.wickets > 0 && (b.wicket_kind || "").toLowerCase() !== "run out") r.wickets += b.wickets;
  }
  for (const o of overSummaries(balls)) {
    if (o.legal === 6 && o.bowlers.length === 1 && o.balls.every((b) => bowlerRuns(b) === 0))
      rows.get(o.bowlers[0]).maidens += 1;
  }
  return [...rows.values()].map((r) => ({ ...r, overs: oversText(r.legal), economy: rate(r.runs, r.legal) }));
}

/** Completed partnerships plus the unbroken one, with fall-of-wicket details. */
export function partnerships(balls) {
  const stands = [];
  const falls = [];
  let score = 0, legal = 0, runs = 0, faced = 0, pair = [];
  for (const b of balls) {
    for (const n of [b.batter_name, b.non_striker_name]) if (n && !pair.includes(n)) pair.push(n);
    score += ballTotal(b);
    runs += ballTotal(b);
    if (b.is_legal) { legal += 1; faced += 1; }
    if (b.wickets > 0) {
      falls.push({ wicket: falls.length + 1, score, over: oversText(legal), name: b.wicket_player || b.batter_name });
      stands.push({ pair, runs, balls: faced, unbroken: false });
      runs = 0; faced = 0; pair = [];
    }
  }
  if (pair.length) stands.push({ pair, runs, balls: faced, unbroken: true });
  return { stands, falls };
}

/** Score at the current run rate for the rest of the innings. */
export function projectedScore(runs, legalBalls, oversLimit) {
  if (!legalBalls) return null;
  return Math.round(runs + (runs / legalBalls) * Math.max(0, oversLimit * 6 - legalBalls));
}

// Standard normal CDF (Abramowitz-Stegun approximation).
function cdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const p = 0.3989423 * Math.exp((-z * z) / 2) *
    t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

export const PAR_RUN_RATE = 8.2;

/**
 * Heuristic estimate (percent) that the BATTING side wins. Not trained on match data.
 * Expected runs still to come = balls left x par rate x sqrt(wickets left / 10).
 * Chase: compare that with the runs needed. First innings: compare the projected
 * total with a par total. Uncertainty shrinks as fewer balls remain.
 */
export function winProbability({ target, runs, wickets, legalBalls, oversLimit }) {
  const ballsLeft = Math.max(0, oversLimit * 6 - legalBalls);
  const wicketsLeft = Math.max(0, 10 - wickets);
  if (target != null) {
    if (runs >= target) return 100;
    if (!ballsLeft || !wicketsLeft) return runs === target - 1 ? 50 : 0;
  }
  const still = wicketsLeft ? ballsLeft * (PAR_RUN_RATE / 6) * Math.sqrt(wicketsLeft / 10) : 0;
  const z =
    target != null
      ? (still - (target - runs - 0.5)) / (1.9 * Math.sqrt(ballsLeft) + 1)
      : (runs + still - (PAR_RUN_RATE * oversLimit)) / (2 * Math.sqrt(ballsLeft) + 18);
  return Math.min(99, Math.max(1, Math.round(cdf(z) * 100)));
}

/** End-of-over series for charts. `target` is null in the first innings. */
export function progression(balls, { target = null, oversLimit }) {
  let runs = 0, wickets = 0, legal = 0;
  return overSummaries(balls).map((o) => {
    runs += o.runs; wickets += o.wickets; legal += o.legal;
    const left = oversLimit * 6 - legal;
    return {
      over: o.over,
      overRuns: o.runs,
      overWickets: o.wickets,
      runs,
      wickets,
      runRate: rate(runs, legal),
      required: target != null && left > 0 ? rate(Math.max(0, target - runs), left) : null,
      winProb: winProbability({ target, runs, wickets, legalBalls: legal, oversLimit }),
    };
  });
}
