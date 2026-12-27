import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  ClipboardList,
  MessageCircle,
  Users,
} from "lucide-react";
import { matchApi } from "../api/client";
import { useMatchWebSocket } from "../hooks/useMatchWebSocket";
import Scoreboard from "../components/Scoreboard";
import CommentaryFeed from "../components/CommentaryFeed";
import PredictionPanel from "../components/PredictionPanel";
import ChatPanel from "../components/ChatPanel";
import AskMatchPanel from "../components/AskMatchPanel";
import LivePitchRadar from "../components/LivePitchRadar";
import RadialGauge from "../components/RadialGauge";
import MatchStatsView from "../components/MatchStatsView";
import PlayersView from "../components/PlayersView";
import TopFansCard from "../components/TopFansCard";
import TeamBadge from "../components/TeamBadge";
import { MatchCentreSkeleton } from "../components/Skeletons";
import { useToast } from "../context/ToastContext";

const TABS = [
  { id: "live", label: "Live Score", icon: Activity },
  { id: "commentary", label: "Ball-by-Ball", icon: MessageCircle },
  { id: "scorecard", label: "Scorecard", icon: ClipboardList },
  { id: "stats", label: "Match Stats", icon: BarChart3 },
  { id: "players", label: "Players", icon: Users },
];

export default function MatchCentrePage() {
  const { matchId = "demo" } = useParams();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [match, setMatch] = useState(null);
  const [scoreboard, setScoreboard] = useState(null);
  const [balls, setBalls] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flashSeq, setFlashSeq] = useState(null);
  const [predRefresh, setPredRefresh] = useState(0);
  const [activeTab, setActiveTab] = useState("live");
  const [replayBallSeq, setReplayBallSeq] = useState(null);
  const [isReplayPlaying, setIsReplayPlaying] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [detail, ballsRes, chatRes, lbRes] = await Promise.all([
        matchApi.detail(matchId),
        matchApi.balls(matchId, 0, 500),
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

  // Smooth scroll to sidebar-targeted sections (?section=predictions|chat|ask)
  useEffect(() => {
    const section = searchParams.get("section");
    if (!section || loading) return;
    const el = document.getElementById(`section-${section}`);
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 120);
    }
  }, [searchParams, loading]);

  const handleBall = useCallback(
    (ballEvent) => {
      setBalls((prev) => {
        if (prev.some((b) => b.seq === ballEvent.seq)) return prev;
        return [...prev, ballEvent];
      });
      setFlashSeq(ballEvent.seq);
      matchApi
        .detail(matchId)
        .then((detail) => {
          setMatch(detail);
          setScoreboard(detail.scoreboard);
        })
        .catch(() => {});
      setPredRefresh((n) => n + 1);
    },
    [matchId]
  );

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

  const { status: wsStatus, lastSeq } = useMatchWebSocket({
    matchId,
    initialSeq: match?.latest_seq || 0,
    onBall: handleBall,
    onScoreboard: handleScoreboard,
    onCommentaryUpdate: handleCommentaryUpdate,
    onChatMessage: handleChatMessage,
    onLeaderboardUpdate: handleLeaderboardUpdate,
    onReset: handleReset,
  });

  useEffect(() => {
    if (!isReplayPlaying || replayBallSeq === null) return;
    const timer = setInterval(() => {
      setReplayBallSeq((currentSeq) => {
        const idx = balls.findIndex((b) => b.seq === currentSeq);
        if (idx < 0 || idx >= balls.length - 1) {
          setIsReplayPlaying(false);
          return null;
        }
        return balls[idx + 1].seq;
      });
    }, 2000);
    return () => clearInterval(timer);
  }, [isReplayPlaying, replayBallSeq, balls]);

  if (loading) {
    return <MatchCentreSkeleton />;
  }

  if (error || !match) {
    return (
      <div className="max-w-xl mx-auto my-12 card-surface p-8 text-center space-y-4">
        <h2 className="text-xl font-display font-bold text-rose-500">
          Match Not Found
        </h2>
        <p className="text-sm text-ink-muted">
          {error || "Could not load match data."}
        </p>
        <Link to="/" className="btn-secondary inline-flex">
          <ArrowLeft className="h-4 w-4" />
          Back to Matches
        </Link>
      </div>
    );
  }

  const lastBall = balls.length > 0 ? balls[balls.length - 1] : match.last_ball;
  const isReplayMode = replayBallSeq !== null;
  const replayIndex = isReplayMode ? balls.findIndex((b) => b.seq === replayBallSeq) : -1;
  const displayedBall = isReplayMode && replayIndex >= 0 ? balls[replayIndex] : lastBall;
  const canPrev = balls.length > 0 && (isReplayMode ? replayIndex > 0 : balls.length > 1);
  const canNext = isReplayMode && replayIndex >= 0 && replayIndex < balls.length - 1;

  const handleSelectBall = (ball) => {
    if (!ball) return;
    setReplayBallSeq(ball.seq);
    setIsReplayPlaying(false);
  };

  const handlePrevBall = () => {
    if (!balls.length) return;
    setIsReplayPlaying(false);
    if (!isReplayMode) {
      if (balls.length > 1) setReplayBallSeq(balls[balls.length - 2].seq);
      return;
    }
    if (replayIndex > 0) setReplayBallSeq(balls[replayIndex - 1].seq);
  };

  const handleNextBall = () => {
    if (!isReplayMode || replayIndex < 0) return;
    setIsReplayPlaying(false);
    if (replayIndex < balls.length - 1) {
      setReplayBallSeq(balls[replayIndex + 1].seq);
    } else {
      setReplayBallSeq(null);
    }
  };

  const handleToggleReplayPlay = () => {
    if (!balls.length) return;
    if (!isReplayMode) {
      const startIdx = Math.max(0, balls.length - 5);
      setReplayBallSeq(balls[startIdx].seq);
      setIsReplayPlaying(true);
      return;
    }
    setIsReplayPlaying((p) => !p);
  };

  const handleReturnToLive = () => {
    setIsReplayPlaying(false);
    setReplayBallSeq(null);
  };
  const battingShort =
    (scoreboard?.batting_team || match.team_a) === match.team_a
      ? match.team_a_short
      : match.team_b_short;
  const bowlingShort =
    (scoreboard?.bowling_team || match.team_b) === match.team_a
      ? match.team_a_short
      : match.team_b_short;

  // Derived real stats for the Live Match Stats gauge card
  const innNum = scoreboard?.innings_number || match.current_innings || 1;
  const innBalls = balls.filter((b) => b.innings === innNum);
  const totalFours = innBalls.filter((b) => b.runs === 4).length;
  const totalSixes = innBalls.filter((b) => b.runs >= 6).length;

  const renderBattingTable = (compact = false) => {
    const rows = compact ? (match.batting_card || []).slice(0, 4) : match.batting_card || [];
    return (
      <div className="card-surface overflow-hidden">
        <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamBadge shortCode={battingShort} size="sm" />
            <h3 className="font-display font-bold text-sm text-ink truncate">
              {scoreboard?.batting_team || match.team_a} Innings
            </h3>
          </div>
          <span className="font-mono text-xs font-bold text-brand-text tabular-nums shrink-0">
            {scoreboard?.total_runs ?? 0}/{scoreboard?.total_wickets ?? 0} ({scoreboard?.overs_display ?? "0.0"})
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-[13px]">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle border-b border-line bg-inset/50">
                <th className="py-2 px-4 text-left">Batter</th>
                <th className="py-2 px-2.5 text-right">R(B)</th>
                <th className="py-2 px-2 text-right">4s</th>
                <th className="py-2 px-2 text-right">6s</th>
                <th className="py-2 px-4 text-right">SR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-5 text-center text-ink-muted text-xs">
                    No batting data yet.
                  </td>
                </tr>
              ) : (
                rows.map((b) => (
                  <tr key={b.name} className="hover:bg-elevated/50 transition">
                    <td className="py-2.5 px-4 font-semibold text-ink whitespace-nowrap">
                      {b.is_striker && (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand mr-1.5 align-middle" />
                      )}
                      {b.name}
                      {b.is_striker && <span className="text-brand-text font-extrabold ml-0.5">*</span>}
                      {!compact && (
                        <span className="ml-2 text-[10px] font-normal text-ink-subtle">
                          {b.is_out ? "out" : "not out"}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-bold text-ink tabular-nums whitespace-nowrap">
                      {b.runs}
                      <span className="text-ink-subtle font-normal">({b.balls})</span>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-ink-secondary tabular-nums">
                      {b.fours}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-ink-secondary tabular-nums">
                      {b.sixes}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                      {b.strike_rate}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderBowlingTable = (compact = false) => {
    const rows = compact ? (match.bowling_card || []).slice(0, 4) : match.bowling_card || [];
    return (
      <div className="card-surface overflow-hidden">
        <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamBadge shortCode={bowlingShort} size="sm" />
            <h3 className="font-display font-bold text-sm text-ink truncate">
              Bowling
            </h3>
          </div>
          <span className="text-[11px] font-medium text-ink-muted truncate">
            {scoreboard?.bowling_team || match.team_b}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-[13px]">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle border-b border-line bg-inset/50">
                <th className="py-2 px-4 text-left">Bowler</th>
                <th className="py-2 px-2.5 text-right">O</th>
                <th className="py-2 px-2.5 text-right">R</th>
                <th className="py-2 px-2.5 text-right">W</th>
                <th className="py-2 px-4 text-right">Eco</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-5 text-center text-ink-muted text-xs">
                    No bowling data yet.
                  </td>
                </tr>
              ) : (
                rows.map((bw) => (
                  <tr key={bw.name} className="hover:bg-elevated/50 transition">
                    <td className="py-2.5 px-4 font-semibold text-ink whitespace-nowrap">
                      {bw.name}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-ink-secondary tabular-nums">
                      {bw.overs_display}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-ink-secondary tabular-nums">
                      {bw.runs_conceded}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-extrabold text-rose-500 tabular-nums">
                      {bw.wickets}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                      {bw.economy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Main Broadcast Grid: Primary Arena + Right Rail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Main Arena (8 cols) */}
        <div className="xl:col-span-8 space-y-5 min-w-0">
          <Scoreboard
            match={match}
            scoreboard={scoreboard}
            lastBall={lastBall}
            recentOvers={match.recent_overs || []}
            wsStatus={wsStatus}
            flashSeq={flashSeq}
          />

          {/* 5-Tab Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <div
              className="inline-flex items-center gap-1 rounded-2xl border border-line bg-surface p-1.5 shadow-card"
              role="tablist"
              aria-label="Match centre sections"
            >
              {TABS.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(id)}
                    className={`pill-tab !py-2 !px-3.5 !text-xs sm:!text-[13px] ${
                      active ? "pill-tab-active" : "pill-tab-idle"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>
            <span className="ml-auto hidden sm:inline font-mono text-[10px] text-ink-subtle shrink-0">
              seq #{lastSeq}
            </span>
          </div>

          {/* Active Tab Content */}
          {activeTab === "live" && (
            <div className="space-y-5">
              {/* Side-by-side Live Batting & Bowling */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderBattingTable(true)}
                {renderBowlingTable(true)}
              </div>

              <CommentaryFeed
                balls={balls}
                maxHeight="max-h-[340px]"
                selectedBallSeq={replayBallSeq}
                onSelectBall={handleSelectBall}
              />

              <TopFansCard entries={leaderboard} />
            </div>
          )}

          {activeTab === "commentary" && (
            <CommentaryFeed
              balls={balls}
              maxHeight="max-h-[640px]"
              selectedBallSeq={replayBallSeq}
              onSelectBall={handleSelectBall}
            />
          )}

          {activeTab === "scorecard" && (
            <div className="space-y-5">
              {renderBattingTable(false)}
              {renderBowlingTable(false)}
            </div>
          )}

          {activeTab === "stats" && (
            <MatchStatsView
              balls={balls}
              scoreboard={scoreboard}
              battingCard={match.batting_card || []}
              bowlingCard={match.bowling_card || []}
            />
          )}

          {activeTab === "players" && (
            <PlayersView
              match={match}
              battingCard={match.batting_card || []}
              bowlingCard={match.bowling_card || []}
            />
          )}

          {/* Grounded AI Q&A below main tab area */}
          <AskMatchPanel matchId={matchId} />
        </div>

        {/* Right Broadcast Rail (4 cols) */}
        <aside className="xl:col-span-4 space-y-5 min-w-0">
          {/* Live Tactical Pitch Radar */}
          <LivePitchRadar
            scoreboard={scoreboard}
            lastBall={displayedBall}
            balls={balls}
            match={match}
            isReplayMode={isReplayMode}
            isReplayPlaying={isReplayPlaying}
            canPrev={canPrev}
            canNext={canNext}
            onPrevBall={handlePrevBall}
            onNextBall={handleNextBall}
            onToggleReplayPlay={handleToggleReplayPlay}
            onReturnToLive={handleReturnToLive}
          />

          {/* Live Match Stats Dual Radial Gauges */}
          <div className="card-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-ink flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-brand-text" />
                Live Match Stats
              </h2>
              <span className="text-[11px] font-mono text-ink-subtle tabular-nums">
                Ov {scoreboard?.overs_display ?? "0.0"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 justify-items-center py-1">
              <RadialGauge
                value={scoreboard?.run_rate ?? 0}
                max={15}
                label="Run Rate"
                displayValue={Number(scoreboard?.run_rate ?? 0).toFixed(2)}
                color="brand"
                size={112}
              />
              {scoreboard?.required_run_rate !== null &&
              scoreboard?.required_run_rate !== undefined ? (
                <RadialGauge
                  value={scoreboard.required_run_rate}
                  max={18}
                  label="Required RR"
                  displayValue={Number(scoreboard.required_run_rate).toFixed(2)}
                  color="violet"
                  size={112}
                />
              ) : (
                <RadialGauge
                  value={scoreboard?.partnership_runs ?? 0}
                  max={Math.max(50, scoreboard?.total_runs ?? 50)}
                  label="Partnership"
                  displayValue={`${scoreboard?.partnership_runs ?? 0}`}
                  sublabel={`${scoreboard?.partnership_balls ?? 0} balls`}
                  color="sky"
                  size={112}
                />
              )}
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between text-xs font-semibold text-ink-muted tabular-nums">
              <span>
                Fours <strong className="text-ink ml-0.5">{totalFours}</strong>
              </span>
              <span className="text-line-strong">•</span>
              <span>
                Sixes <strong className="text-brand-text ml-0.5">{totalSixes}</strong>
              </span>
              <span className="text-line-strong">•</span>
              <span>
                Extras <strong className="text-ink ml-0.5">{scoreboard?.extras_total ?? 0}</strong>
              </span>
            </div>
          </div>

          {/* Interactive Next-Over Predictions */}
          <PredictionPanel matchId={matchId} refreshTrigger={predRefresh} />

          {/* Moderated Live Fan Chat */}
          <ChatPanel
            matchId={matchId}
            messages={chatMessages}
            onMessageSent={handleChatMessage}
          />
        </aside>
      </div>
    </div>
  );
}
