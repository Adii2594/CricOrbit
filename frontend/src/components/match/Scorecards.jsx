import { battingCard, bowlingCard, partnerships, ballTotal } from "../../utils/matchStats";

export function Card({ title, children }) {
  return (
    <section className="rounded-2xl border border-blue-900/70 bg-[#08163a] p-3 sm:p-4">
      <h3 className="mb-2 font-bold">{title}</h3>
      {children}
    </section>
  );
}

export function Table({ head, rows, empty = "No data yet." }) {
  if (!rows.length) return <p className="text-sm text-slate-400">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs sm:text-sm tabular-nums">
        <thead className="text-slate-400">
          <tr>{head.map((h, i) => <th key={h} className={`px-1 py-1 font-medium ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, n) => (
            <tr key={n} className="border-t border-blue-900/50">
              {r.map((c, i) => <td key={i} className={`px-1 py-1.5 ${i ? "text-right" : "text-left"}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BattingTable({ balls, striker, atCrease = false }) {
  const rows = battingCard(balls).filter((b) => !atCrease || !b.out);
  return (
    <Table
      head={["Batter", "R", "B", "4s", "6s", "SR"]}
      empty="No batting figures yet."
      rows={rows.map((b) => [
        <span key="n">
          <b className="font-semibold">{b.name}{b.name === striker && !b.out ? " *" : ""}</b>
          <span className="block text-[11px] text-slate-400">{b.out || "not out"}</span>
        </span>,
        <b key="r">{b.runs}</b>, b.balls, b.fours, b.sixes, b.strikeRate.toFixed(1),
      ])}
    />
  );
}

export function BowlingTable({ balls, only }) {
  return (
    <Table
      head={["Bowler", "O", "M", "R", "W", "Econ"]}
      empty="No bowling figures yet."
      rows={bowlingCard(balls)
        .filter((b) => !only || b.name === only)
        .map((b) => [b.name, b.overs, b.maidens, b.runs, <b key="w">{b.wickets}</b>, b.economy.toFixed(2)])}
    />
  );
}

export function FullInnings({ balls, team, striker }) {
  const { falls } = partnerships(balls);
  const sum = (type) => balls.filter((b) => b.extra_type === type).reduce((n, b) => n + b.extras, 0);
  const extras = balls.reduce((n, b) => n + b.extras, 0);
  const total = balls.reduce((n, b) => n + ballTotal(b), 0);
  return (
    <div className="space-y-3">
      <Card title={`${team} batting — ${total}/${falls.length}`}>
        <BattingTable balls={balls} striker={striker} />
        <p className="mt-2 text-sm text-slate-300">
          Extras <b>{extras}</b> (wides {sum("wide")}, no balls {sum("no_ball")}, byes {sum("bye")}, leg byes {sum("leg_bye")})
        </p>
      </Card>
      <Card title="Bowling"><BowlingTable balls={balls} /></Card>
      <Card title="Fall of wickets">
        <Table head={["Batter", "Wicket", "Score", "Over"]} empty="No wickets have fallen."
          rows={falls.map((f) => [f.name, f.wicket, f.score, f.over])} />
      </Card>
    </div>
  );
}
