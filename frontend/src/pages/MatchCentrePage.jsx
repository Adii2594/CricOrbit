import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Trophy } from "lucide-react";
import { matchApi } from "../api/client";
import { useMatchWebSocket } from "../hooks/useMatchWebSocket";
import PredictionPanel from "../components/PredictionPanel";
import ChatPanel from "../components/ChatPanel";
import AskMatchPanel from "../components/AskMatchPanel";
import { MatchCentreSkeleton } from "../components/Skeletons";
import { useToast } from "../context/ToastContext";
import CommentaryFeed from "../components/CommentaryFeed";
import CricketGround from "../components/match/CricketGround";
import { LineChart, OverBars } from "../components/match/Charts";
import { BattingTable, BowlingTable, Card, FullInnings, Table } from "../components/match/Scorecards";
import { formatBallBadge, ballBadgeClass } from "../utils/format";
import {
  PAR_RUN_RATE, battingCard, bowlingCard, mergeBall, partnerships, progression,
  projectedScore, winProbability,
} from "../utils/matchStats";

const TABS = ["Live Score", "Commentary", "Full Scorecard", "Match Statistics", "Playing XI"];

export default function MatchCentrePage() {
  const { matchId = "demo" } = useParams();
  // Remount per match so socket sequence numbers and ball history never carry over.
  return <MatchCentre key={matchId} matchId={matchId} />;
}

function MatchCentre({ matchId }) {
  const { showToast } = useToast();

  const [match, setMatch] = useState(null);
  const [scoreboard, setScoreboard] = useState(null);
  const [balls, setBalls] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [inningsView, setInningsView] = useState(null);
  const refreshTimer = useRef(null);
  const [predRefresh, setPredRefresh] = useState(0);
  const [tab, setTab] = useState("Live Score");

  const loadAll = useCallback(async () => {
    try {
      const [detail, ballsRes, chatRes, lbRes] = await Promise.all([
        matchApi.detail(matchId),
        matchApi.balls(matchId, 0, 1000),
        matchApi.chatList(matchId),
        matchApi.leaderboard(matchId),
      ]);
      setMatch(detail);
      setScoreboard(detail.scoreboard);
      setBalls(ballsRes.balls || []);
      setChatMessages(chatRes.messages || []);
      setLeaderboard(lbRes.entries || []);
      setError("");
    } catch (err) {
      setError(err.userMessage || "Failed to load match centre.");
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    setLoading(true);
    loadAll();
  }, [loadAll]);

  // A reconnect can replay many balls at once, so refresh the detail once per burst.
  const handleBall = useCallback((ballEvent) => {
    setBalls((prev) => mergeBall(prev, ballEvent));
    clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => {
      matchApi
        .detail(matchId)
        .then((detail) => {
          setMatch(detail);
          setScoreboard(detail.scoreboard);
        })
        .catch(() => {});
      setPredRefresh((n) => n + 1);
    }, 250);
  }, [matchId]);

  useEffect(() => () => clearTimeout(refreshTimer.current), []);

  const handleScoreboard = useCallback((event) => {
    if (event.scoreboard) {
      setScoreboard(event.scoreboard);
      setMatch((prev) =>
        prev
          ? {
              ...prev,
              status: event.match_status || prev.status,
              current_innings: event.current_innings || prev.current_innings,
            }
          : prev
      );
    }
  }, []);

  const handleCommentaryUpdate = useCallback((event) => {
    setBalls((prev) =>
      prev.map((b) =>
        b.seq === event.seq
          ? {
              ...b,
              commentary: event.commentary,
              commentary_source: event.commentary_source || "ai",
            }
          : b
      )
    );
  }, []);

  const handleChatMessage = useCallback((msg) => {
    setChatMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  }, []);

  const handleLeaderboardUpdate = useCallback(
    (event) => {
      if (event.leaderboard?.entries) {
        setLeaderboard(event.leaderboard.entries);
      }
      setPredRefresh((n) => n + 1);
      if (event.over_scored) {
        showToast(
          `Over ${event.over_scored.over_number} scored (${event.over_scored.total_runs} runs) — Leaderboard updated!`,
          "info"
        );
      }
    },
    [showToast]
  );

  const handleReset = useCallback(() => {
    showToast("Demo match reset — new innings starting!", "info");
    loadAll();
    setPredRefresh((n) => n + 1);
  }, [loadAll, showToast]);

  const { status: wsStatus } = useMatchWebSocket({
    matchId,
    initialSeq: match?.latest_seq || 0,
    onBall: handleBall,
    onScoreboard: handleScoreboard,
    onCommentaryUpdate: handleCommentaryUpdate,
    onChatMessage: handleChatMessage,
    onLeaderboardUpdate: handleLeaderboardUpdate,
    onReset: handleReset,
  });

  if (loading) {
    return <MatchCentreSkeleton />;
  }

  if (error || !match) {
    return (
      <div className="max-w-xl mx-auto my-12 card-surface p-8 text-center space-y-4">
        <h2 className="text-xl font-display font-bold text-rose-400">
          Match Not Found
        </h2>
        <p className="text-sm text-slate-400">{error || "Could not load match data."}</p>
        <Link to="/" className="btn-secondary inline-flex">
          <ArrowLeft className="h-4 w-4" />
          Back to Matches
        </Link>
      </div>
    );
  }

  const lastBall = balls.length > 0 ? balls[balls.length - 1] : match.last_ball;
  const inningsNo = scoreboard?.innings_number || match.current_innings;
  const current = balls.filter((b) => b.innings === inningsNo);
  const viewNo = inningsView || inningsNo;
  const viewBalls = balls.filter((b) => b.innings === viewNo);
  const oversLimit = match.overs_limit;
  const inningsList = (match.innings_scores || []).map((s) =>
    s.innings_number === inningsNo && scoreboard ? scoreboard : s
  );
  const scoreFor = (team) =>
    inningsList.find((s) => s.batting_team === team && (s.legal_balls > 0 || s.innings_number === inningsNo));
  const viewInnings = inningsList.find((s) => s.innings_number === viewNo);
  const series = progression(viewBalls, { target: viewInnings?.target ?? null, oversLimit });
  const stands = partnerships(viewBalls).stands;
  const battingProb =
    scoreboard && current.length
      ? winProbability({
          target: scoreboard.target,
          runs: scoreboard.total_runs,
          wickets: scoreboard.total_wickets,
          legalBalls: scoreboard.legal_balls,
          oversLimit,
        })
      : null;
  const projected =
    scoreboard && match.status === "live"
      ? projectedScore(scoreboard.total_runs, scoreboard.legal_balls, oversLimit)
      : null;
  const falls = partnerships(current).falls;
  const finished = match.status === "completed";

  const inningsPicker = balls.some((b) => b.innings === 2) && (
    <div className="flex gap-1">
      {[1, 2].map((n) => (
        <button key={n} onClick={() => setInningsView(n)} aria-pressed={viewNo === n}
          className={`rounded-full border px-3 py-1 text-xs ${viewNo === n ? "border-cyan-400 bg-blue-600" : "border-blue-800"}`}>
          Innings {n}
        </button>
      ))}
    </div>
  );
  const teamOf = (n) => inningsList.find((s) => s.innings_number === n)?.batting_team || "";

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-3 min-w-0">
        <section aria-label="Live scoreboard" className="rounded-2xl border border-blue-700/60 bg-[radial-gradient(ellipse_at_top_left,#bfe6fb_0%,#dcf1fd_45%,#eef9ff_100%)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <Link to="/live" className="rounded-full border border-blue-500/50 px-3 py-1.5 inline-flex items-center gap-1.5"><ArrowLeft className="h-4 w-4" />All matches</Link>
            <span className="flex items-center gap-3">
              <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold">{wsStatus === "live" ? (match.status === "live" ? "● LIVE" : match.status) : "Reconnecting…"}</span>
              <span className="inline-flex items-center gap-1.5"><Trophy className="h-4 w-4 text-amber-400" />{match.series_name || match.title}</span>
            </span>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-around gap-4 text-center">
            {[[match.team_a, match.team_a_short], [match.team_b, match.team_b_short]].map(([team, short], i) => {
              const s = scoreFor(team);
              return (
                <Fragment key={team}>
                  {i === 1 && <span className="text-2xl sm:text-4xl font-black italic text-sky-300">VS</span>}
                  <div>
                    <Flag code={short} />
                    <h2 className="mt-1 font-bold uppercase">{team}</h2>
                    <p className="text-4xl font-black tabular-nums">{s ? `${s.total_runs}/${s.total_wickets}` : "–"}</p>
                    <p className="text-sm text-slate-300">{s ? `(${s.overs_display} overs)` : "Yet to bat"}</p>
                  </div>
                </Fragment>
              );
            })}
            <div className="w-full sm:w-auto rounded-xl border border-blue-700/60 bg-blue-950/70 px-6 py-3">
              {scoreboard?.runs_needed != null ? (
                <><p className="font-bold">{scoreboard.batting_team} need</p>
                  <p className="text-3xl font-black text-cyan-300">{scoreboard.runs_needed} runs</p>
                  <p className="text-sm font-semibold">from {scoreboard.balls_remaining} balls</p></>
              ) : (
                <><p className="font-bold">{scoreboard?.batting_team} batting</p><p className="text-sm text-slate-300">{match.result_text || "First innings"}</p></>
              )}
              <p className="mt-2 rounded-full bg-blue-700 px-4 py-1 text-sm font-bold">
                CRR {scoreboard?.run_rate ?? "–"}
                {scoreboard?.required_run_rate != null && ` • RRR ${scoreboard.required_run_rate}`}
              </p>
              {scoreboard?.target != null && <p className="mt-1 text-xs">Target {scoreboard.target}</p>}
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-slate-300">
            {[finished ? match.result_text : `Innings ${inningsNo}`, match.toss_info, match.venue].filter(Boolean).join(" • ")}
          </p>
        </section>

        <div className="flex gap-1 overflow-x-auto rounded-full border border-blue-900 bg-blue-950/50 p-1" role="tablist">
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${tab === t ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white" : "text-slate-300"}`}>{t}</button>
          ))}
        </div>

        {tab === "Live Score" && (
          <>
            <div className="xl:hidden">
              <CricketGround lastBall={lastBall} scoreboard={scoreboard} recentBalls={balls} live={match.status === "live"} />
            </div>
            <Card title={`${scoreboard?.batting_team || match.team_a} — at the crease`}>
              <BattingTable balls={current} striker={scoreboard?.striker_name} atCrease />
              <p className="mt-2 text-sm text-slate-300">
                Partnership <b>{scoreboard?.partnership_runs ?? 0}</b> ({scoreboard?.partnership_balls ?? 0} balls)
                {falls.length > 0 && <> • Last wicket {falls.at(-1).name} at {falls.at(-1).score}/{falls.length}</>}
              </p>
            </Card>
            <Card title="Current bowler">
              <BowlingTable balls={current} only={scoreboard?.current_bowler} />
            </Card>
            <Card title="Last six deliveries">
              <div className="flex gap-2">
                {current.slice(-6).map((b) => (
                  <span key={b.seq} className={`grid h-9 min-w-[36px] place-items-center rounded-full border px-1 text-sm font-bold ${ballBadgeClass(formatBallBadge(b))}`}>{formatBallBadge(b)}</span>
                ))}
                {current.length === 0 && <span className="text-sm text-slate-400">No deliveries yet.</span>}
              </div>
            </Card>
            <CommentaryFeed balls={current} limit={1} />
          </>
        )}
        {tab === "Commentary" && <CommentaryFeed balls={balls} />}
        {tab === "Full Scorecard" && (
          <>
            {inningsPicker}
            <FullInnings balls={viewBalls} team={teamOf(viewNo)} striker={viewNo === inningsNo ? scoreboard?.striker_name : null} />
          </>
        )}
        {tab === "Match Statistics" && (
          <>
            {inningsPicker}
            {series.length === 0 ? <Card title="Match statistics"><p className="text-sm text-slate-400">Charts appear after the first ball.</p></Card> : (
              <div className="grid gap-3 lg:grid-cols-2">
                <LineChart title="Run rate by over" data={series} overs={oversLimit} series={[
                  { key: "runRate", label: "Run rate", colour: "#22d3ee" },
                  ...(viewInnings?.target != null ? [{ key: "required", label: "Required", colour: "#a855f7" }] : []),
                ]} />
                <OverBars title="Runs per over" data={series} overs={oversLimit} />
                <LineChart title="Wickets progression" data={series} overs={oversLimit} max={10}
                  series={[{ key: "wickets", label: "Wickets", colour: "#ef4444" }]} />
                <LineChart title={`Win estimate: ${teamOf(viewNo)}`} data={series} overs={oversLimit} max={100}
                  series={[{ key: "winProb", label: "Chance %", colour: "#a855f7" }]} />
              </div>
            )}
            <Card title="Partnerships">
              {stands.map((p, i) => (
                <div key={i} className="mb-2 text-sm">
                  <div className="flex justify-between gap-2"><span>{p.pair.join(" & ")}{p.unbroken ? " *" : ""}</span><b>{p.runs} ({p.balls})</b></div>
                  <div className="h-1.5 rounded bg-blue-950"><div className="h-full rounded bg-purple-500" style={{ width: `${(100 * p.runs) / Math.max(1, ...stands.map((x) => x.runs))}%` }} /></div>
                </div>
              ))}
              {stands.length === 0 && <p className="text-sm text-slate-400">No partnerships yet.</p>}
            </Card>
            <Card title="Top performers">
              <Table head={["Batter", "Runs", "Balls", "SR"]} rows={[...battingCard(viewBalls)].sort((a, b) => b.runs - a.runs).slice(0, 3).map((b) => [b.name, b.runs, b.balls, b.strikeRate])} />
              <div className="mt-3"><Table head={["Bowler", "Wkts", "Runs", "Econ"]} rows={[...bowlingCard(viewBalls)].sort((a, b) => b.wickets - a.wickets || a.economy - b.economy).slice(0, 3).map((b) => [b.name, b.wickets, b.runs, b.economy])} /></div>
            </Card>
          </>
        )}
        {tab === "Playing XI" && (
          <div className="grid grid-cols-2 gap-3">
            {[[match.team_a, match.team_a_players], [match.team_b, match.team_b_players]].map(([team, list]) => (
              <Card key={team} title={team}>
                {list?.length ? <ol className="list-decimal pl-5 text-sm space-y-1">{list.map((p) => <li key={p}>{p}</li>)}</ol>
                  : <p className="text-sm text-slate-400">Line-up not announced.</p>}
              </Card>
            ))}
          </div>
        )}

        <Card title="Top Fans This Match">
          {leaderboard.length === 0 ? <p className="text-sm text-slate-400">No points yet. Make a prediction to appear here.</p> : (
            <ol className="grid gap-2 sm:grid-cols-3">
              {leaderboard.slice(0, 3).map((e) => (
                <li key={e.user_id} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-500 font-black text-black">{e.rank}</span>
                  <span><b className="block text-sm">{e.user_name}</b><span className="text-cyan-300 font-bold">{e.total_points} pts</span></span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <div className="space-y-3 min-w-0">
        <div className="hidden xl:block">
          <CricketGround lastBall={lastBall} scoreboard={scoreboard} recentBalls={balls} live={match.status === "live"} />
        </div>
        <Card title="Win probability">
          {finished ? <p className="text-sm">{match.result_text}</p> : battingProb == null ? <p className="text-sm text-slate-400">Available after the first ball.</p> : (
            <>
              <div className="flex justify-between gap-2 text-sm font-bold">
                <span className="text-cyan-300">{scoreboard.batting_team} {battingProb}%</span>
                <span className="text-purple-700">{scoreboard.bowling_team} {100 - battingProb}%</span>
              </div>
              <div className="mt-1 flex h-2.5 overflow-hidden rounded-full bg-purple-500"><div className="bg-cyan-400 transition-all duration-500" style={{ width: `${battingProb}%` }} /></div>
              <p className="mt-2 text-[11px] text-slate-400">
                Estimate from score, wickets and balls left against a par rate of {PAR_RUN_RATE} an over. It is a simple formula, not a trained model.
              </p>
            </>
          )}
          {projected != null && <p className="mt-2 text-sm">Projected score at current rate: <b>{projected}</b></p>}
        </Card>
        <div id="predictions"><PredictionPanel matchId={matchId} refreshTrigger={predRefresh} /></div>
        <div id="chat"><ChatPanel matchId={matchId} messages={chatMessages} onMessageSent={handleChatMessage} /></div>
        <div id="ask"><AskMatchPanel matchId={matchId} /></div>
      </div>
    </div>
  );
}

function Flag({ code }) {
  const styles = {
    IND: "linear-gradient(#f93 33%, #fff 33% 66%, #138808 66%)",
    AUS: "#012169",
  };
  return (
    <span className="mx-auto grid h-9 w-14 place-items-center rounded text-xs font-bold" style={{ background: styles[code] || "#1e3a8a" }}>
      {code === "IND" ? <span className="h-2.5 w-2.5 rounded-full border-2 border-blue-900" /> : code === "AUS" ? "✦ ✦" : code}
    </span>
  );
}
