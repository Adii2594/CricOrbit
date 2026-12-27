// Batting and bowling figures, calculated only from saved deliveries.
export function batting(balls, includeOut, striker) {
  const rows = new Map()
  const out = new Set()
  for (const b of balls) {
    const p = rows.get(b.batsman) ?? { r: 0, b: 0, f: 0, s: 0 }
    p.r += b.runs_bat
    p.b += b.extras.type === 'wide' ? 0 : 1
    p.f += b.runs_bat === 4 ? 1 : 0
    p.s += b.runs_bat === 6 ? 1 : 0
    rows.set(b.batsman, p)
    if (b.dismissed) out.add(b.dismissed)
  }
  return [...rows]
    .filter(([name]) => includeOut || !out.has(name))
    .map(([name, p]) => [out.has(name) ? `${name} (out)` : name === striker ? `▶ ${name} *` : name, `${p.r} (${p.b})`, p.f, p.s, p.b ? ((p.r * 100) / p.b).toFixed(1) : '0.0'])
}

export function bowling(balls) {
  const rows = new Map()
  for (const b of balls) {
    const p = rows.get(b.bowler) ?? { balls: 0, r: 0, w: 0, f: 0, s: 0 }
    const illegal = ['wide', 'no_ball'].includes(b.extras.type)
    p.balls += illegal ? 0 : 1
    p.r += b.runs_bat + (illegal ? b.extras.runs : 0)
    p.w += b.wickets
    p.f += b.runs_bat === 4 ? 1 : 0
    p.s += b.runs_bat === 6 ? 1 : 0
    rows.set(b.bowler, p)
  }
  return [...rows].map(([name, p]) => [name, `${Math.floor(p.balls / 6)}.${p.balls % 6}`, p.r, p.w, p.balls ? ((p.r * 6) / p.balls).toFixed(2) : '–', p.f, p.s])
}

const ILLEGAL = ['wide', 'no_ball']

export function partnershipAndWickets(balls) {
  let runs = 0, faced = 0, total = 0, legal = 0
  const fall = []
  for (const b of balls) {
    runs += b.runs
    total += b.runs
    faced += b.extras.type === 'wide' ? 0 : 1
    legal += ILLEGAL.includes(b.extras.type) ? 0 : 1
    if (b.wickets) {
      fall.push({ wicket: fall.length + 1, total, name: b.dismissed, over: `${Math.floor(legal / 6)}.${legal % 6}` })
      runs = 0
      faced = 0
    }
  }
  return { runs, faced, fall }
}

// A simple estimate from the current score, not a trained model. Returns the batting side's %.
export function winEstimate({ target, runs, wickets, legalBalls, overs, completed }) {
  const total = overs * 6
  const left = total - legalBalls
  if (target && runs >= target) return 100
  if (completed || (target && (left <= 0 || wickets >= 10))) return target && runs === target - 1 ? 50 : 0
  const wicketsLeft = 10 - wickets
  let edge
  if (target) {
    const expected = left * 1.35 * Math.min(1, 0.35 + wicketsLeft * 0.09)
    edge = (expected - (target - runs)) / (4 + Math.sqrt(left) * 2)
  } else {
    const projected = runs + left * 1.3 * Math.min(1, 0.35 + wicketsLeft * 0.09)
    edge = (projected - 155) / 25
  }
  return Math.round(Math.min(99, Math.max(1, 100 / (1 + Math.exp(-edge)))))
}

export function byOver(balls) {
  const overs = new Map()
  for (const b of balls) {
    const o = overs.get(b.over) ?? { over: b.over, balls: [], runs: 0, wickets: 0, bowler: b.bowler }
    o.balls.push(b)
    o.runs += b.runs
    o.wickets += b.wickets
    overs.set(b.over, o)
  }
  return [...overs.values()].reverse()
}
