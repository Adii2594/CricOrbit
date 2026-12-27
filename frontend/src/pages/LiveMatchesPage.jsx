import MatchCard from "../components/MatchCard";
import { MatchCardSkeleton } from "../components/Skeletons";
import { useMatches } from "../hooks/useMatches";

export default function LiveMatchesPage() {
  const { matches, loading, error } = useMatches();
  const groups = [
    ["Live", matches.filter((m) => m.status === "live" || m.status === "innings_break")],
    ["Upcoming", matches.filter((m) => m.status === "upcoming")],
    ["Results", matches.filter((m) => m.status === "completed")],
  ];
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Matches</h1>
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      {loading && <MatchCardSkeleton />}
      {!loading && groups.map(([title, list]) => (
        <section key={title}>
          <h2 className="mb-3 text-lg font-bold">{title}</h2>
          {list.length === 0 ? <p className="card-surface p-4 text-sm text-slate-400">No {title.toLowerCase()} matches.</p> : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map((m) => <MatchCard key={m.id} match={m} />)}</div>
          )}
        </section>
      ))}
    </div>
  );
}
