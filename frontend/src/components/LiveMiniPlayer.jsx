import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { matchApi } from "../api/client";

export default function LiveMiniPlayer() {
  const { pathname } = useLocation();
  const [match, setMatch] = useState(null);
  const [closed, setClosed] = useState(null);
  const hidden = pathname.startsWith("/matches/");

  useEffect(() => {
    if (hidden) return;
    let on = true;
    const load = () =>
      matchApi.list("live").then((list) => on && setMatch(list[0] || null)).catch(() => on && setMatch(null));
    load();
    const timer = setInterval(load, 4000);
    return () => { on = false; clearInterval(timer); };
  }, [hidden]);

  if (hidden || !match || closed === match.id) return null;
  const score = match.innings_scores?.find((i) => i.innings_number === match.current_innings);
  return (
    <div className="fixed right-3 bottom-20 lg:bottom-4 z-40 w-60 rounded-2xl border border-navy-600 bg-navy-900 p-3 shadow-xl">
      <button onClick={() => setClosed(match.id)} aria-label="Close mini score" className="absolute right-2 top-2 text-slate-400"><X className="h-4 w-4" /></button>
      <Link to={`/matches/${match.id}`} className="block">
        <p className="text-xs font-bold text-rose-400">Live now</p>
        <p className="truncate pr-5 text-sm font-semibold">{match.team_a} v {match.team_b}</p>
        {score && <p className="tabular-nums text-xl font-bold">{score.total_runs}/{score.wickets ?? score.total_wickets} <span className="text-xs text-slate-400">{score.overs_display} overs</span></p>}
        <p className="text-xs text-sky-400">Back to match</p>
      </Link>
    </div>
  );
}
