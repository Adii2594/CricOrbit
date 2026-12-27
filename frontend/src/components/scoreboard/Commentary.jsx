import { byOver } from './scorecard.js'

function look(b) {
  if (b.wickets) return ['W', 'bg-red-600', 'border-l-red-500', 'WICKET']
  if (b.runs_bat === 6) return ['6', 'bg-violet-600', 'border-l-violet-500', 'SIX']
  if (b.runs_bat === 4) return ['4', 'bg-blue-600', 'border-l-blue-500', 'FOUR']
  if (b.extras.type) {
    const short = { wide: 'Wd', no_ball: 'Nb', bye: 'B', leg_bye: 'Lb' }[b.extras.type]
    return [`${b.runs}${short}`, 'bg-amber-700', 'border-l-amber-500', 'EXTRA']
  }
  return [b.runs || '•', 'bg-slate-600', 'border-l-transparent', null]
}

export default function Commentary({ balls, limit }) {
  const overs = byOver(balls).slice(0, limit)
  return (
    <section className="card">
      <h3 className="card-title">Ball-by-Ball Commentary</h3>
      {overs.length === 0 && <p className="text-sm text-slate-400">Waiting for the first ball.</p>}
      <div className="max-h-128 overflow-y-auto">
        {overs.map((o) => (
          <div key={o.over} className="mb-3">
            <div className="sticky top-0 z-10 flex justify-between gap-2 rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold">
              <span>Over {o.over + 1} · {o.bowler}</span>
              <span className="whitespace-nowrap">{o.runs} runs{o.wickets ? ` · ${o.wickets} wkt` : ''}</span>
            </div>
            <ul>
              {[...o.balls].reverse().map((b) => {
                const [mark, fill, edge, label] = look(b)
                return (
                  <li key={b.seq} className={`row-in flex items-center gap-3 border-b border-l-4 border-b-slate-800 px-2 py-2 text-sm ${edge}`}>
                    <span className="w-9 shrink-0 font-bold tabular-nums">{b.over}.{b.ball}</span>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${fill}`}>{mark}</span>
                    <span className="min-w-0">{label && <b className="mr-2 text-xs tracking-wide">{label}</b>}{b.commentary}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
