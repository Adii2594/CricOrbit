import { useEffect, useState } from "react";
import { matchApi } from "../api/client";

/** Loads matches, lets the visitor pick one and renders `children(match)`. */
export default function MatchPicker({ title, intro, children }) {
  const [matches, setMatches] = useState(null);
  const [id, setId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    matchApi
      .list()
      .then((data) => {
        setMatches(data);
        setId((data.find((m) => m.status === "live") || data[0])?.id || "");
      })
      .catch((err) => setError(err.userMessage || "Failed to load matches."));
  }, []);

  const match = matches?.find((m) => m.id === id);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-slate-400">{intro}</p>
      </div>
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      {!matches && !error && <p className="text-sm text-slate-400">Loading matches…</p>}
      {matches?.length === 0 && <p className="text-sm text-slate-400">No matches available yet.</p>}
      {match && (
        <>
          <select value={id} onChange={(e) => setId(e.target.value)} className="input-field" aria-label="Choose match">
            {matches.map((m) => <option key={m.id} value={m.id}>{m.team_a_short} vs {m.team_b_short} ({m.status})</option>)}
          </select>
          <div key={match.id}>{children(match)}</div>
        </>
      )}
    </div>
  );
}
