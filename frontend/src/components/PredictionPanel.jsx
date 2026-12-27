import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Lock, Target, Trophy } from "lucide-react";
import { matchApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const BUCKETS = [
  { id: "0-5", label: "0–5 Runs", hint: "Tight over", tone: "from-sky-500/20 to-sky-500/5" },
  { id: "6-10", label: "6–10 Runs", hint: "Steady scoring", tone: "from-brand/20 to-brand/5" },
  { id: "11+", label: "11+ Runs", hint: "Big over", tone: "from-amber-500/20 to-amber-500/5" },
];

export default function PredictionPanel({ matchId, refreshTrigger = 0 }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [state, setState] = useState(null);
  const [selectedBucket, setSelectedBucket] = useState("6-10");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPredictions = useCallback(async () => {
    try {
      const data = await matchApi.predictions(matchId);
      setState(data);
      setError("");
    } catch (err) {
      setError(err.userMessage || "Failed to load predictions.");
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    loadPredictions();
  }, [loadPredictions, refreshTrigger]);

  const openPredExists = state?.predictions?.some(
    (p) =>
      p.innings === state.current_innings &&
      p.over_number === state.open_over_number
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!state?.is_open || !state?.open_over_number) return;
    setSubmitting(true);
    setError("");
    try {
      await matchApi.submitPrediction(matchId, {
        innings: state.current_innings,
        over_number: state.open_over_number,
        bucket: selectedBucket,
      });
      showToast(
        `Prediction locked for Over ${state.open_over_number}: ${selectedBucket} runs`,
        "success"
      );
      await loadPredictions();
    } catch (err) {
      setError(err.userMessage || "Could not submit prediction.");
      showToast(err.userMessage || "Prediction rejected", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="section-predictions" className="card-surface p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display font-bold text-base text-ink flex items-center gap-2">
            <Target className="h-4 w-4 text-brand-text" />
            Next-Over Predictions
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Exact: <span className="text-brand-text font-bold">+10 pts</span> • Adjacent:{" "}
            <span className="text-sky-600 dark:text-sky-400 font-bold">+3 pts</span>
          </p>
        </div>
        {isAuthenticated && (
          <div className="rounded-xl bg-inset border border-line px-3 py-1.5 text-right shrink-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
              Your Pts
            </p>
            <p className="font-mono text-sm font-extrabold text-brand-text tabular-nums">
              {state?.total_points ?? 0}
            </p>
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-28 rounded-xl bg-inset animate-pulse" />
      ) : !isAuthenticated ? (
        <div className="rounded-xl border border-line bg-inset/70 p-4 text-center space-y-3">
          <p className="text-xs text-ink-muted leading-relaxed">
            Log in to predict next-over runs and climb the match leaderboard.
          </p>
          <div className="flex justify-center gap-2">
            <Link to="/login" className="btn-secondary !py-1.5 !px-3.5 text-xs">
              Log in
            </Link>
            <Link to="/signup" className="btn-primary !py-1.5 !px-3.5 text-xs">
              Sign up
            </Link>
          </div>
        </div>
      ) : state?.is_open && state?.open_over_number ? (
        openPredExists ? (
          <div className="rounded-xl border border-brand/35 bg-brand/10 p-4 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-brand-text shrink-0" />
            <div className="text-sm">
              <p className="font-bold text-brand-text">
                Prediction locked for Over {state.open_over_number}
              </p>
              <p className="text-xs text-ink-secondary mt-0.5">
                Points award automatically once Over {state.open_over_number} finishes.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-ink">
                Predict Innings {state.current_innings}, Over {state.open_over_number}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-text">
                <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse-live" />
                Open
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {BUCKETS.map((b) => {
                const active = selectedBucket === b.id;
                return (
                  <button
                    type="button"
                    key={b.id}
                    onClick={() => setSelectedBucket(b.id)}
                    className={`rounded-xl border p-3 text-center transition-all ${
                      active
                        ? `border-brand bg-gradient-to-b ${b.tone} text-ink ring-2 ring-brand/25 shadow-sm`
                        : "border-line bg-inset/70 text-ink-secondary hover:border-line-strong hover:bg-elevated"
                    }`}
                  >
                    <p className="font-mono text-xs sm:text-sm font-extrabold">{b.label}</p>
                    <p className="text-[10px] text-ink-muted mt-0.5">{b.hint}</p>
                  </button>
                );
              })}
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs text-rose-500 dark:text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2"
              >
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? "Submitting…" : `Submit Prediction (${selectedBucket})`}
            </button>
          </form>
        )
      ) : (
        <div className="rounded-xl border border-line bg-inset/70 p-4 flex items-center gap-3 text-xs text-ink-muted">
          <Lock className="h-4 w-4 shrink-0 text-ink-subtle" />
          <span>{state?.lock_reason || "Predictions are currently locked."}</span>
        </div>
      )}

      {/* Prediction History */}
      {isAuthenticated && (
        <div className="space-y-2 pt-3 border-t border-line">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle flex items-center gap-1.5">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            Your Prediction History
          </h3>
          {!state?.predictions?.length ? (
            <p className="text-xs text-ink-muted py-1.5">
              No predictions submitted for this match yet.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {state.predictions.map((pred) => (
                <div
                  key={pred.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-inset/60 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-ink">
                      Inn {pred.innings} • Ov {pred.over_number}
                    </span>
                    <span className="ml-2 font-mono font-semibold text-brand-text">
                      Pick: {pred.bucket}
                    </span>
                  </div>
                  <div className="text-right tabular-nums">
                    {pred.status === "scored" ? (
                      <span
                        className={`font-mono font-bold ${
                          pred.points === 10
                            ? "text-brand-text"
                            : pred.points === 3
                            ? "text-sky-600 dark:text-sky-300"
                            : "text-ink-muted"
                        }`}
                      >
                        {pred.actual_runs} runs • +{pred.points} pts
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-300 font-semibold">
                        Pending
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
