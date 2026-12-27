import { Users } from "lucide-react";
import TeamBadge from "./TeamBadge";
import { getInitials } from "../utils/format";

export default function PlayersView({ match, battingCard = [], bowlingCard = [] }) {
  const batByName = new Map(battingCard.map((b) => [b.name, b]));
  const bowlByName = new Map(bowlingCard.map((b) => [b.name, b]));

  const renderSquad = (teamName, shortCode, players = []) => (
    <div className="card-surface overflow-hidden">
      <div className="px-5 py-3.5 border-b border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <TeamBadge shortCode={shortCode} size="sm" />
          <div>
            <h3 className="font-display font-bold text-base text-ink">{teamName}</h3>
            <p className="text-[11px] text-ink-muted">{players.length} squad players</p>
          </div>
        </div>
        <Users className="h-4 w-4 text-ink-subtle" />
      </div>

      {players.length === 0 ? (
        <p className="p-6 text-center text-xs text-ink-muted">
          Playing squad not published yet.
        </p>
      ) : (
        <div className="divide-y divide-line/60">
          {players.map((name, idx) => {
            const bat = batByName.get(name);
            const bowl = bowlByName.get(name);
            return (
              <div
                key={`${shortCode}-${name}-${idx}`}
                className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-elevated/60 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-8 w-8 rounded-full bg-inset border border-line flex items-center justify-center text-[11px] font-bold text-ink-secondary shrink-0">
                    {getInitials(name)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">
                      {name}
                      {bat?.is_striker && (
                        <span className="ml-1.5 rounded bg-brand/15 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-brand-text">
                          Striker
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-ink-subtle">
                      Squad #{idx + 1}
                      {bat ? (bat.is_out ? " • Out" : " • Not out") : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-xs font-mono tabular-nums">
                  {bat && (
                    <span className="rounded-lg bg-brand/12 border border-brand/25 px-2 py-0.5 font-bold text-brand-text">
                      {bat.runs}({bat.balls})
                    </span>
                  )}
                  {bowl && (
                    <span className="rounded-lg bg-sky-500/12 border border-sky-500/25 px-2 py-0.5 font-bold text-sky-600 dark:text-sky-300">
                      {bowl.wickets}/{bowl.runs_conceded}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {renderSquad(match?.team_a || "Team A", match?.team_a_short, match?.team_a_players || [])}
      {renderSquad(match?.team_b || "Team B", match?.team_b_short, match?.team_b_players || [])}
    </div>
  );
}
