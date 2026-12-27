// Field positions and ball paths are illustrations: the match data has no tracking.
const FIELDERS = [[60, 70], [150, 28], [255, 55], [285, 135], [230, 185], [95, 190], [38, 135], [205, 90], [105, 92]]
const SHOTS = [[40, 40], [270, 40], [300, 120], [250, 200], [60, 200], [20, 110], [160, 12]]

export default function Ground({ ball }) {
  const hit = ball && ball.runs_bat > 0
  const [x, y] = SHOTS[(ball?.seq ?? 0) % SHOTS.length]
  const reach = !hit ? 0 : ball.runs_bat >= 4 ? 1 : 0.45
  const tag = !ball ? 'Waiting' : ball.wickets ? 'WICKET!' : ball.runs_bat === 6 ? 'SIX!' : ball.runs_bat === 4 ? 'FOUR!'
    : ball.extras.type ? `${ball.extras.type.replace('_', ' ')} +${ball.runs}` : ball.runs ? `${ball.runs} run(s)` : 'Dot ball'

  return (
    <figure className="card overflow-hidden p-0">
      <svg viewBox="0 0 320 220" className="block w-full bg-[#0e3320]" role="img" aria-label={`Ground view: ${tag}`}>
        <ellipse cx="160" cy="110" rx="154" ry="104" fill="#2f7a3f" stroke="#fff" strokeWidth="2" />
        <ellipse cx="160" cy="110" rx="90" ry="66" fill="#37894a" stroke="#ffffff66" strokeDasharray="4 5" />
        <rect x="148" y="66" width="24" height="90" rx="2" fill="#d2b27a" />
        <path d="M144 80h32M144 142h32M155 69v5M160 69v5M165 69v5M155 148v5M160 148v5M165 148v5" stroke="#fff" strokeWidth="1.5" />
        {FIELDERS.map(([fx, fy]) => <circle key={`${fx}-${fy}`} cx={fx} cy={fy} r="4.5" fill="#f8fafc" />)}
        <circle cx="160" cy="62" r="5" fill="#f8fafc" />
        <circle cx="166" cy="163" r="5" fill="#f97316" />
        <circle cx="166" cy="78" r="5.5" fill="#38bdf8" />
        <circle cx="154" cy="142" r="5.5" fill="#38bdf8" />
        {ball && (
          <circle key={ball.seq} className="delivery" cx="165" cy="152" r="4" fill="#ef4444" stroke="#fff"
            style={{ '--dx': `${(x - 165) * reach}px`, '--dy': `${(y - 82) * reach}px` }} />
        )}
      </svg>
      <figcaption className="p-3 text-center">
        <b className={`text-xl ${ball?.wickets ? 'text-red-500' : 'text-cyan-400'}`}>{tag}</b>
        {ball && <span className="block text-sm">{ball.bowler} to {ball.batsman}</span>}
        <span className="block text-xs text-slate-400">Positions and ball path are illustrative</span>
      </figcaption>
    </figure>
  )
}
