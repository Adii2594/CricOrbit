import { useEffect, useState } from 'react'
import api from '../../api/client.js'
import Commentary from './Commentary.jsx'
import Ground from './Ground.jsx'
import { batting, bowling, partnershipAndWickets, winEstimate } from './scorecard.js'

const card = 'card'
const TABS = ['Live Score', 'Ball-by-Ball', 'Scorecard', 'Match Stats']

export default function MatchView({ status, live, lastSeq, reload, side, bottom }) {
  const [match, setMatch] = useState(null)
  const [seen, setSeen] = useState(() => new Map())
  const [tab, setTab] = useState(TABS[0])
  const [failed, setFailed] = useState(false)

  const add = (list) => setSeen((old) => new Map([...old, ...list.map((b) => [b.seq, b])].slice(-400)))

  useEffect(() => {
    api.get('/api/matches/demo')
      .then((res) => { setMatch((old) => (old && res.data.last_seq < old.last_seq ? old : res.data)); setFailed(false) })
      .catch(() => setFailed(true))
  }, [lastSeq, reload])

  useEffect(() => add(live.map((m) => m.data)), [live])

  // The whole current game, so the scorecard is right after a refresh.
  useEffect(() => {
    api.get('/api/matches/demo')
      .then((res) => api.get(`/api/matches/demo/balls?since=${Math.max(0, res.data.last_seq - 300)}`))
      .then((res) => add(res.data.balls))
      .catch(() => {})
  }, [reload])

  if (!match) return <p className="p-4">{failed ? 'Cannot reach the backend. Is it running?' : 'Loading match…'}</p>

  const all = [...seen.values()].sort((a, b) => a.seq - b.seq)
  const current = all.filter((b) => b.game_no === match.game_no && b.innings === match.innings)
  const score = match.scores.find((s) => s.innings === match.innings)
  const need = match.target && score ? Math.max(match.target - score.runs, 0) : null
  const left = match.overs_limit * 6 - (score?.legal_balls ?? 0)
  const required = need !== null && left > 0 ? Number(((need * 6) / left).toFixed(2)) : null
  const last = current.at(-1)
  const fours = current.filter((b) => b.runs_bat === 4).length
  const sixes = current.filter((b) => b.runs_bat === 6).length

  const { runs: pRuns, faced: pBalls, fall } = partnershipAndWickets(current)
  // Who faces next: strike changes on odd runs and at the end of an over.
  let striker = last?.batsman
  if (last) {
    const illegal = ['wide', 'no_ball'].includes(last.extras.type)
    const legalCount = score?.legal_balls ?? 0
    const odd = (last.runs - (illegal ? 1 : 0)) % 2 === 1
    const overEnd = !illegal && legalCount % 6 === 0
    if (last.wickets) striker = overEnd ? last.non_striker : null
    else if (odd !== overEnd) striker = last.non_striker
  }
  const chance = score ? winEstimate({
    target: match.target, runs: score.runs, wickets: score.wickets,
    legalBalls: score.legal_balls, overs: match.overs_limit, completed: match.status === 'completed',
  }) : null
  const other = match.innings === 1 ? match.team_b : match.team_a
  const tables = (
    <div className="grid gap-3">
      <Table title={`${score?.batting_team ?? match.team_a} Innings`}
        head={['Batsman', 'R (B)', '4s', '6s', 'SR']} rows={batting(current, tab === 'Scorecard', striker)} />
      <Table title="Bowling" head={['Bowler', 'O', 'R', 'W', 'Econ', '4s', '6s']} rows={bowling(current)} />
      <section className="card flex flex-wrap items-center justify-between gap-3 text-sm">
        <p>🤝 Partnership <b className="text-lg">{pRuns}</b> ({pBalls} balls)</p>
        <div className="flex flex-wrap gap-2">
          <span className="text-slate-400">Fall of wickets:</span>
          {fall.length === 0 && <span>none yet</span>}
          {fall.map((w) => <span key={w.wicket} className="rounded-full bg-slate-800 px-2">{w.total}/{w.wicket} {w.name} ({w.over})</span>)}
        </div>
      </section>
    </div>
  )

  return (
    <main className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 px-3 pb-6 sm:px-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0 space-y-3">
        <section aria-label="Live scoreboard" className={`${card} hero`}>
          <div className="flex justify-between text-sm">
            <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
              {status === 'Connected' ? `● ${match.status.toUpperCase()}` : status}
            </span>
            <span>🏆 Demo T20 · Match {match.game_no}</span>
          </div>
          <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center md:grid-cols-[1fr_auto_1fr_auto]">
            {[match.team_a, match.team_b].map((team, i) => {
              const s = match.scores.find((x) => x.batting_team === team)
              return (
                <div key={team} className="contents">
                  {i === 1 && <span className="text-3xl font-black italic sm:text-5xl text-cyan-400">VS</span>}
                  <div>
                    <span className={`mx-auto grid h-11 w-14 place-items-center rounded font-bold text-white ${i ? 'bg-amber-600' : 'bg-blue-600'}`}>
                      {team.split(' ').map((w) => w[0]).join('')}
                    </span>
                    <h2 className="mt-1 font-bold uppercase">{team}</h2>
                    <p className="text-4xl font-extrabold tabular-nums sm:text-5xl">{s ? `${s.runs}/${s.wickets}` : '–'}</p>
                    <p className="text-sm text-slate-300">{s ? `(${s.overs} overs)` : 'Yet to bat'}</p>
                  </div>
                </div>
              )
            })}
            <div className="col-span-3 rounded-xl border border-blue-600/50 bg-slate-950/70 px-6 py-4 md:col-span-1">
              <p className="font-bold">{score?.batting_team ?? 'Match'} {need !== null ? 'need' : 'batting'}</p>
              {need !== null && <><p className="text-3xl font-black text-cyan-400">{need} runs</p><p className="text-sm">from {left} balls</p></>}
              <p className="mt-2 rounded-full bg-blue-600 px-4 py-1 text-sm font-bold text-white">Run Rate: {score?.run_rate ?? '–'}</p>
            </div>
          </div>
        </section>

        <div role="tablist" className="flex gap-1 overflow-x-auto rounded-full border border-slate-800 bg-slate-900 p-1">
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold ${tab === t ? 'bg-linear-to-r from-blue-600 to-sky-500 text-white' : ''}`}>{t}</button>
          ))}
        </div>

        {tab === 'Live Score' && <>{tables}<Commentary balls={current} limit={2} /></>}
        {tab === 'Ball-by-Ball' && <Commentary balls={current} />}
        {tab === 'Scorecard' && tables}
        {tab === 'Match Stats' && (
          <Table title="Match Stats" head={['Measure', 'This innings']}
            rows={[['Fours', fours], ['Sixes', sixes], ['Extras', score?.extras.total ?? 0], ['Wickets', score?.wickets ?? 0]]} />
        )}
        {bottom}
      </div>

      <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 md:grid-cols-2 xl:grid-cols-1">
        <Ground ball={last} />
        {chance !== null && (
          <section className="card">
            <h3 className="card-title">Win probability <span className="text-xs font-normal text-slate-400">(estimate)</span></h3>
            <div className="flex justify-between text-sm font-semibold">
              <span>{score.batting_team} {chance}%</span><span>{100 - chance}% {other}</span>
            </div>
            <div role="meter" aria-label={`${score.batting_team} win chance`} aria-valuenow={chance} aria-valuemin={0} aria-valuemax={100}
              className="mt-2 h-3 overflow-hidden rounded-full bg-violet-500">
              <div className="h-full bg-sky-500 transition-all duration-700" style={{ width: `${chance}%` }} />
            </div>
          </section>
        )}
        <section className={card}>
          <h3 className="font-bold">📊 Live Match Stats</h3>
          <div className="mt-2 flex justify-around">
            <Gauge label="Run Rate" value={score?.run_rate} color="#0ea5e9" />
            <Gauge label="Required RR" value={required} color="#a855f7" />
          </div>
          <p className="text-center text-sm">Fours <b>{fours}</b> | Sixes <b>{sixes}</b> | Overs <b>{score?.overs ?? '0.0'}</b></p>
        </section>
        {side}
      </aside>
    </main>
  )
}

function Table({ title, head, rows, className = '' }) {
  return (
    <section className={`${card} overflow-x-auto ${className}`}>
      <h3 className="mb-2 font-bold">{title}</h3>
      <table className="w-full text-sm tabular-nums">
        <thead className="text-slate-400">
          <tr>{head.map((h, i) => <th key={h} className={`py-1 font-medium ${i ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-t border-slate-800">
              {r.map((c, i) => <td key={i} className={`py-1.5 ${i ? 'pl-2 text-right' : 'text-left'}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function Gauge({ label, value, color }) {
  const fill = Math.min((value ?? 0) / 18, 1) * 270
  return (
    <div className="grid h-28 w-28 place-items-center rounded-full"
      style={{ background: `conic-gradient(from 225deg, ${color} ${fill}deg, #64748b55 ${fill}deg 270deg, transparent 270deg)` }}>
      <div className="grid h-23 w-23 place-content-center rounded-full bg-slate-900 text-center">
        <span className="text-xs">{label}</span><b className="text-xl">{value ?? '–'}</b>
      </div>
    </div>
  )
}
