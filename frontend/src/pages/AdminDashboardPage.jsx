import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Play,
  RotateCcw,
  Shield,
  Square,
  StepForward,
  Users,
  Wifi,
} from "lucide-react";
import { adminApi, matchApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import { getInitials } from "../utils/format";

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [overview, setOverview] = useState(null);
  const [matches, setMatches] = useState([]);
  const [users, setUsers] = useState([]);
  const [simStatuses, setSimStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyMatch, setBusyMatch] = useState(null);
  const [intervalSec, setIntervalSec] = useState(2.5);

  const loadDashboard = useCallback(async () => {
    try {
      const [ov, ms, us] = await Promise.all([
        adminApi.overview(),
        matchApi.list(),
        adminApi.users(),
      ]);
      setOverview(ov);
      setMatches(ms);
      setUsers(us);

      const statusEntries = await Promise.all(
        ms.map(async (m) => {
          try {
            const st = await adminApi.simStatus(m.id);
            return [m.id, st];
          } catch {
            return [m.id, null];
          }
        })
      );
      setSimStatuses(Object.fromEntries(statusEntries));
    } catch (err) {
      showToast(err.userMessage || "Failed to load admin dashboard", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSimAction = async (matchId, action) => {
    setBusyMatch(`${matchId}-${action}`);
    try {
      const payload =
        action === "start"
          ? { action, interval_seconds: Number(intervalSec) || 2.5 }
          : { action };
      const res = await adminApi.simControl(matchId, payload);
      showToast(`${matchId}: ${res.message}`, "success");
      await loadDashboard();
    } catch (err) {
      showToast(err.userMessage || "Simulator command failed", "error");
    } finally {
      setBusyMatch(null);
    }
  };

  const handleRoleToggle = async (targetUser) => {
    const nextRole = targetUser.role === "admin" ? "fan" : "admin";
    try {
      await adminApi.updateRole(targetUser.id, nextRole);
      showToast(`Updated ${targetUser.name} to ${nextRole}`, "success");
      await loadDashboard();
    } catch (err) {
      showToast(err.userMessage || "Could not update role", "error");
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-28 card-surface" />
        <div className="h-64 card-surface" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header Banner */}
      <div className="hero-arena p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <div className="relative z-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
            <Shield className="h-3.5 w-3.5" />
            Administrator Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-ink">
            Admin Control Centre
          </h1>
          <p className="text-sm text-ink-muted">
            Manage live simulators, monitor WebSockets, and administer user roles.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 rounded-2xl border border-line bg-surface/85 px-4 py-2.5 text-xs font-semibold text-ink-secondary">
          <label htmlFor="sim-interval">Ball interval (s):</label>
          <input
            id="sim-interval"
            type="number"
            min="0.5"
            max="15"
            step="0.5"
            value={intervalSec}
            onChange={(e) => setIntervalSec(e.target.value)}
            className="input-field !w-20 !py-1.5 !text-xs font-mono"
          />
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Matches",
            value: overview?.total_matches ?? 0,
            icon: Activity,
            tone: "bg-brand/12 text-brand-text border-brand/25",
          },
          {
            label: "Live Matches",
            value: overview?.live_matches ?? 0,
            icon: Play,
            tone: "bg-rose-500/12 text-rose-500 border-rose-500/25",
          },
          {
            label: "Registered Users",
            value: overview?.total_users ?? 0,
            icon: Users,
            tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25",
          },
          {
            label: "Active WS Clients",
            value: overview?.active_ws_connections ?? 0,
            icon: Wifi,
            tone: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25",
          },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card-surface p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-ink-muted">{label}</p>
              <p className="text-3xl font-display font-extrabold text-ink tabular-nums mt-1">
                {value}
              </p>
            </div>
            <div className={`h-11 w-11 rounded-2xl border flex items-center justify-center shrink-0 ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Matches & Simulator Table */}
      <section className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 className="font-display font-bold text-base text-ink">
            Match &amp; Simulator Management
          </h2>
          <span className="text-xs font-mono text-ink-subtle">
            {matches.length} match{matches.length === 1 ? "" : "es"}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10.5px] font-bold uppercase tracking-wider text-ink-subtle border-b border-line bg-inset/60">
                <th className="py-3 px-4 text-left">Match</th>
                <th className="py-3 px-3 text-left">Score</th>
                <th className="py-3 px-3 text-left">Simulator</th>
                <th className="py-3 px-4 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {matches.map((m) => {
                const st = simStatuses[m.id];
                const running = st?.running ?? m.simulator_running;
                return (
                  <tr key={m.id} className="hover:bg-elevated/50 transition">
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/matches/${m.id}`}
                        className="font-display font-bold text-ink hover:text-brand-text transition"
                      >
                        {m.title}
                      </Link>
                      <p className="text-[11px] font-mono text-ink-subtle">
                        id: {m.id} • seq: #{st?.latest_seq ?? m.latest_seq} • status: {m.status}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 font-mono font-semibold text-ink-secondary tabular-nums whitespace-nowrap">
                      {st ? `${st.score_display} (${st.overs_display})` : "—"}
                    </td>
                    <td className="py-3.5 px-3">
                      {running ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/12 border border-brand/35 px-2.5 py-0.5 text-[11px] font-bold text-brand-text whitespace-nowrap">
                          <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse-live" />
                          Running ({st?.interval_seconds ?? 2.5}s)
                        </span>
                      ) : (
                        <span className="rounded-full bg-inset border border-line px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                          Stopped
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {!running ? (
                          <button
                            onClick={() => handleSimAction(m.id, "start")}
                            disabled={busyMatch === `${m.id}-start`}
                            className="btn-primary !px-2.5 !py-1.5 !text-xs"
                          >
                            <Play className="h-3 w-3" />
                            Start
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSimAction(m.id, "stop")}
                            disabled={busyMatch === `${m.id}-stop`}
                            className="btn-secondary !px-2.5 !py-1.5 !text-xs !border-rose-500/40 !text-rose-500 dark:!text-rose-300"
                          >
                            <Square className="h-3 w-3" />
                            Stop
                          </button>
                        )}
                        <button
                          onClick={() => handleSimAction(m.id, "step")}
                          disabled={busyMatch === `${m.id}-step`}
                          className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                          title="Generate single delivery"
                        >
                          <StepForward className="h-3 w-3" />
                          +1 Ball
                        </button>
                        <button
                          onClick={() => handleSimAction(m.id, "reset")}
                          disabled={busyMatch === `${m.id}-reset`}
                          className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                          title="Reset match to ball 0"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Reset
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* User Management Table */}
      <section className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 className="font-display font-bold text-base text-ink">User Management</h2>
          <span className="text-xs font-mono text-ink-subtle">{users.length} accounts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10.5px] font-bold uppercase tracking-wider text-ink-subtle border-b border-line bg-inset/60">
                <th className="py-3 px-4 text-left">Name</th>
                <th className="py-3 px-4 text-left">Email</th>
                <th className="py-3 px-3 text-left">Role</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-elevated/50 transition">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {getInitials(u.name)}
                      </div>
                      <span className="font-semibold text-ink">{u.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-ink-muted">{u.email}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        u.role === "admin"
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30"
                          : "bg-inset text-ink-secondary border border-line"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleRoleToggle(u)}
                      className="btn-secondary !px-3 !py-1 !text-xs"
                    >
                      Make {u.role === "admin" ? "Fan" : "Admin"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
