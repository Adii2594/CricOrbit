import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, ArrowRight, Shield, Target, Trophy } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { formatDateTime, getInitials } from "../utils/format";
import RadialGauge from "../components/RadialGauge";

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [profile, setProfile] = useState(user);

  useEffect(() => {
    refreshProfile().then((p) => {
      if (p) setProfile(p);
    });
  }, [refreshProfile]);

  const data = profile || user;
  if (!data) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      {/* Hero Banner Card */}
      <div className="hero-arena p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="relative z-10 h-20 w-20 rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500 flex items-center justify-center text-white font-display font-extrabold text-2xl shadow-glow shrink-0 ring-4 ring-white/20">
          {getInitials(data.name)}
        </div>
        <div className="relative z-10 flex-1 min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-ink">
              {data.name}
            </h1>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                data.role === "admin"
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/35"
                  : "bg-brand/12 text-brand-text border border-brand/35"
              }`}
            >
              {data.role}
            </span>
          </div>
          <p className="text-sm text-ink-muted">{data.email}</p>
          {data.created_at && (
            <p className="text-xs text-ink-subtle">
              Member since {formatDateTime(data.created_at)}
            </p>
          )}
        </div>
        <Link
          to="/matches/demo?section=predictions"
          className="btn-primary relative z-10 shrink-0"
        >
          Make a Prediction
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            icon: Trophy,
            label: "Total Points",
            value: data.total_points ?? 0,
            tone: "bg-brand/12 text-brand-text border-brand/25",
          },
          {
            icon: Target,
            label: "Predictions",
            value: data.total_predictions ?? 0,
            tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25",
          },
          {
            icon: Award,
            label: "Exact Hits",
            value: data.correct_predictions ?? 0,
            tone: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25",
          },
          {
            icon: Shield,
            label: "Matches Played",
            value: data.matches_participated ?? 0,
            tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400 border-violet-500/25",
          },
        ].map(({ icon: Icon, label, value, tone }) => (
          <div key={label} className="card-surface p-5 space-y-3">
            <div className={`h-9 w-9 rounded-xl border flex items-center justify-center ${tone}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-3xl font-display font-extrabold text-ink tabular-nums leading-none">
                {value}
              </p>
              <p className="text-xs text-ink-muted font-medium mt-1.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Accuracy Card */}
      <div className="card-surface p-6 sm:p-7 flex flex-col sm:flex-row items-center gap-6">
        <RadialGauge
          value={data.accuracy_pct ?? 0}
          max={100}
          label="Accuracy"
          displayValue={`${data.accuracy_pct ?? 0}%`}
          color="brand"
          size={132}
        />
        <div className="flex-1 space-y-3 text-center sm:text-left">
          <h2 className="font-display font-extrabold text-lg text-ink">
            Prediction Accuracy Breakdown
          </h2>
          <p className="text-sm text-ink-muted leading-relaxed">
            Calculated across{" "}
            <span className="font-semibold text-ink">
              {data.scored_predictions ?? 0}
            </span>{" "}
            scored over prediction{data.scored_predictions === 1 ? "" : "s"}. Exact
            bucket hits earn <span className="text-brand-text font-bold">+10 pts</span> and
            adjacent hits earn <span className="text-sky-600 dark:text-sky-400 font-bold">+3 pts</span>.
          </p>
          <div className="h-3 rounded-full bg-inset overflow-hidden border border-line">
            <div
              className="h-full bg-gradient-to-r from-brand to-sky-500 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, data.accuracy_pct ?? 0)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
