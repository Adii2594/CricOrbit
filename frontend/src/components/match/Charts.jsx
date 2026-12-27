// Small dependency-free SVG charts. x = over number.
const W = 340, H = 170, L = 30, B = 22, T = 10, R = 8;

function Frame({ title, legend, max, overs, children }) {
  return (
    <figure className="rounded-2xl border border-blue-900/70 bg-[#08163a] p-3">
      <figcaption className="mb-1 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
        {title}
        <span className="flex gap-3 text-xs font-normal text-slate-300">
          {legend?.map(([label, colour]) => (
            <span key={label} className="flex items-center gap-1"><i className="h-2 w-2 rounded-full" style={{ background: colour }} />{label}</span>
          ))}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={title}>
        {[0, 0.5, 1].map((f) => {
          const y = T + (1 - f) * (H - T - B);
          return (
            <g key={f}>
              <line x1={L} x2={W - R} y1={y} y2={y} stroke="#1e3a8a" />
              <text x={L - 4} y={y + 3} textAnchor="end" fontSize="9" fill="#94a3b8">{Math.round(max * f)}</text>
            </g>
          );
        })}
        {Array.from({ length: overs }, (_, i) => i + 1)
          .filter((o) => o === 1 || o % 5 === 0 || overs <= 5)
          .map((o) => <text key={o} x={xOf(o, overs)} y={H - 6} textAnchor="middle" fontSize="9" fill="#94a3b8">{o}</text>)}
        {children}
      </svg>
    </figure>
  );
}

const xOf = (over, overs) => L + ((over - 0.5) / overs) * (W - L - R);
const yOf = (v, max) => T + (1 - v / max) * (H - T - B);

export function LineChart({ title, data, series, overs, max }) {
  const top = max || Math.max(6, Math.ceil(Math.max(0, ...data.flatMap((d) => series.map((s) => d[s.key] ?? 0))) / 6) * 6);
  const clamp = (v) => Math.min(v, top);
  return (
    <Frame title={title} legend={series.map((s) => [s.label, s.colour])} max={top} overs={overs}>
      {series.map((s) => {
        const pts = data.filter((d) => d[s.key] != null);
        return (
          <g key={s.key} fill={s.colour}>
            <polyline fill="none" stroke={s.colour} strokeWidth="2.5"
              points={pts.map((d) => `${xOf(d.over, overs)},${yOf(clamp(d[s.key]), top)}`).join(" ")} />
            {pts.map((d) => (
              <circle key={d.over} cx={xOf(d.over, overs)} cy={yOf(clamp(d[s.key]), top)} r="2.5">
                <title>{`Over ${d.over}: ${s.label} ${d[s.key]}`}</title>
              </circle>
            ))}
          </g>
        );
      })}
    </Frame>
  );
}

export function OverBars({ title, data, overs }) {
  const max = Math.max(6, Math.ceil(Math.max(0, ...data.map((d) => d.overRuns)) / 6) * 6);
  const width = ((W - L - R) / overs) * 0.65;
  return (
    <Frame title={title} legend={[["Runs", "#0ea5e9"], ["Wicket", "#ef4444"]]} max={max} overs={overs}>
      {data.map((d) => (
        <g key={d.over}>
          <rect x={xOf(d.over, overs) - width / 2} y={yOf(d.overRuns, max)} width={width}
            height={H - B - yOf(d.overRuns, max)} rx="2" fill="#0ea5e9">
            <title>{`Over ${d.over}: ${d.overRuns} runs, ${d.overWickets} wickets`}</title>
          </rect>
          {Array.from({ length: d.overWickets }, (_, i) => (
            <circle key={i} cx={xOf(d.over, overs)} cy={Math.max(5, yOf(d.overRuns, max) - 6 - i * 8)} r="3.5" fill="#ef4444" />
          ))}
        </g>
      ))}
    </Frame>
  );
}
