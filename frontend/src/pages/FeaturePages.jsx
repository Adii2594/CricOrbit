import { useCallback, useEffect, useState } from "react";
import { matchApi } from "../api/client";
import { useMatchWebSocket } from "../hooks/useMatchWebSocket";
import MatchPicker from "../components/MatchPicker";
import PredictionPanel from "../components/PredictionPanel";
import ChatPanel from "../components/ChatPanel";
import AskMatchPanel from "../components/AskMatchPanel";

export function PredictionsPage() {
  return (
    <MatchPicker title="Predictions" intro="Call the runs in the next over before its first ball is bowled.">
      {(m) => <LivePredictions match={m} />}
    </MatchPicker>
  );
}

function LivePredictions({ match }) {
  const [refresh, setRefresh] = useState(0);
  const bump = useCallback(() => setRefresh((n) => n + 1), []);
  useMatchWebSocket({ matchId: match.id, initialSeq: match.latest_seq, onBall: bump, onReset: bump });
  return <PredictionPanel matchId={match.id} refreshTrigger={refresh} />;
}

export function ChatPage() {
  return (
    <MatchPicker title="Fan Chat" intro="One room per match. Sign in to post.">
      {(m) => <LiveChat match={m} />}
    </MatchPicker>
  );
}

function LiveChat({ match }) {
  const [messages, setMessages] = useState([]);
  const add = useCallback((msg) => setMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [...prev, msg])), []);
  useEffect(() => {
    matchApi.chatList(match.id).then((r) => (r.messages || []).forEach(add)).catch(() => {});
  }, [match.id, add]);
  useMatchWebSocket({ matchId: match.id, initialSeq: match.latest_seq, onChatMessage: add });
  return <ChatPanel matchId={match.id} messages={messages} onMessageSent={add} />;
}

export function AskPage() {
  return (
    <MatchPicker title="Ask the Match" intro="Answers come from the stored match data.">
      {(m) => <AskMatchPanel matchId={m.id} />}
    </MatchPicker>
  );
}
