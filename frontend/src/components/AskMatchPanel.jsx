import { useState } from "react";
import { Database, Send, Sparkles } from "lucide-react";
import { matchApi } from "../api/client";

const SUGGESTED_QUESTIONS = [
  "Who is the top scorer?",
  "How many wickets have fallen?",
  "What is the current run rate?",
  "Who is batting right now?",
  "How many runs in the last over?",
  "How many balls have been bowled?",
];

export default function AskMatchPanel({ matchId }) {
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ask = async (qText) => {
    const q = (qText ?? question).trim();
    if (q.length < 2) return;
    setLoading(true);
    setError("");
    try {
      const data = await matchApi.askMatch(matchId, q);
      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          question: data.question,
          answer: data.answer,
          source: data.source,
        },
        ...prev,
      ]);
      setQuestion("");
    } catch (err) {
      setError(err.userMessage || "Could not answer that question.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="section-ask" className="card-surface p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display font-bold text-base text-ink flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-500" />
            Ask the Match
          </h2>
          <p className="text-xs text-ink-muted mt-0.5 flex items-center gap-1.5">
            <Database className="h-3 w-3 text-sky-500" />
            Grounded exclusively in verified match records
          </p>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => ask(q)}
            disabled={loading}
            className="rounded-xl border border-line bg-inset/80 px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary hover:border-brand/50 hover:text-brand-text hover:bg-brand/5 transition disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about score, wickets, batters, overs…"
          className="input-field !py-2"
          aria-label="Ask the match question"
        />
        <button
          type="submit"
          disabled={loading || question.trim().length < 2}
          className="btn-primary !px-3.5 !py-2 shrink-0"
          aria-label="Submit question"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>

      {error && (
        <p
          role="alert"
          className="text-xs text-rose-500 dark:text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2"
        >
          {error}
        </p>
      )}

      {loading && (
        <div className="rounded-xl border border-line bg-inset/70 p-3 text-xs text-ink-muted animate-pulse">
          Querying verified match facts…
        </div>
      )}

      {history.length > 0 && (
        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {history.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-line bg-inset/70 p-3.5 space-y-1.5 animate-slide-in"
            >
              <p className="text-xs font-bold text-sky-600 dark:text-sky-300">
                Q: {item.question}
              </p>
              <p className="text-sm text-ink leading-relaxed">{item.answer}</p>
              <p className="text-[10px] font-bold text-ink-subtle uppercase tracking-wider">
                Source:{" "}
                {item.source === "ai" ? "AI grounded answer" : "Verified match engine"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
