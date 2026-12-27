import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Send, ShieldAlert } from "lucide-react";
import { matchApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { formatTime, getInitials } from "../utils/format";

export default function ChatPanel({ matchId, messages = [], onMessageSent, loading = false }) {
  const { isAuthenticated } = useAuth();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [rateLimited, setRateLimited] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setSending(true);
    setError("");
    setRateLimited(false);
    try {
      const msg = await matchApi.sendChat(matchId, trimmed);
      setText("");
      onMessageSent?.(msg);
    } catch (err) {
      if (err.response?.status === 429) {
        setRateLimited(true);
      }
      setError(err.userMessage || "Could not send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div id="section-chat" className="card-surface flex flex-col h-[430px] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-sky-500" />
          <h2 className="font-display font-bold text-base text-ink">Fan Chat</h2>
        </div>
        <span className="rounded-full bg-inset border border-line px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
          AI Moderated • 5/10s
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-inset rounded-xl animate-pulse" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-ink-muted text-center px-6">
            Be the first fan to drop a reaction for this match!
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="flex items-start gap-2.5 rounded-xl border border-line bg-inset/60 px-3 py-2.5 animate-slide-in"
            >
              <div className="h-7 w-7 rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                {getInitials(msg.user_name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-bold text-ink truncate">{msg.user_name}</span>
                  {msg.user_role === "admin" && (
                    <span className="rounded bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-amber-600 dark:text-amber-300">
                      Admin
                    </span>
                  )}
                  <span className="ml-auto text-[10px] text-ink-subtle tabular-nums shrink-0">
                    {formatTime(msg.created_at)}
                  </span>
                </div>
                <p className="text-[13px] text-ink-secondary mt-0.5 break-words leading-snug">
                  {msg.text}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-3 border-t border-line space-y-2 bg-elevated/40">
        {error && (
          <div
            role="alert"
            className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
              rateLimited
                ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300"
                : "border-rose-500/40 bg-rose-500/10 text-rose-500 dark:text-rose-300"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isAuthenticated ? (
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="React to the match…"
              maxLength={500}
              className="input-field !py-2"
              aria-label="Chat message"
            />
            <button
              type="submit"
              disabled={sending || !text.trim()}
              className="btn-primary !px-3.5 !py-2 shrink-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <div className="flex items-center justify-between text-xs text-ink-muted px-1">
            <span>Sign in to join the live fan chat.</span>
            <Link to="/login" className="text-brand-text font-bold hover:underline">
              Log in →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
