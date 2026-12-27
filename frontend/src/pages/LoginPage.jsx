import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogIn, Radio, ShieldCheck, Sparkles, Trophy } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import BrandLogo from "../components/BrandLogo";

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/matches/demo";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.name}!`, "success");
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.userMessage || "Login failed. Check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto my-6 sm:my-10 animate-fade-up">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-line bg-surface shadow-elevated">
        {/* Left Brand Showcase */}
        <div className="hidden lg:flex lg:col-span-5 hero-arena !rounded-none !border-0 !border-r border-line p-8 flex-col justify-between relative">
          <div className="absolute inset-0 pitch-grid-bg opacity-65 pointer-events-none" />
          <div className="relative z-10 space-y-6">
            <BrandLogo />
            <div className="space-y-2.5 pt-4">
              <h2 className="font-display font-extrabold text-2xl text-ink leading-tight">
                Step back into the live match arena.
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Pick up your prediction streaks, chat with fellow cricket fans, and track
                real-time ball-by-ball updates.
              </p>
            </div>
            <div className="space-y-3 pt-2">
              {[
                { icon: Radio, label: "Sub-second WebSocket commentary" },
                { icon: Trophy, label: "Next-over predictions & rankings" },
                { icon: Sparkles, label: "Grounded AI match Q&A engine" },
                { icon: ShieldCheck, label: "Moderated real-time fan chat" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-3 text-xs font-semibold text-ink-secondary">
                  <div className="h-7 w-7 rounded-lg bg-brand/12 border border-brand/30 flex items-center justify-center shrink-0">
                    <Icon className="h-3.5 w-3.5 text-brand-text" />
                  </div>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="relative z-10 text-[11px] text-ink-subtle pt-6">
            CricOrbit • Every Ball. Every Fan. Every Moment.
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
          <div className="space-y-1.5">
            <div className="lg:hidden mb-4">
              <BrandLogo />
            </div>
            <h1 className="text-2xl font-display font-extrabold text-ink">
              Sign in to CricOrbit
            </h1>
            <p className="text-sm text-ink-muted">
              Predict overs, join live chat, and track your leaderboard rank.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold text-ink-secondary mb-1.5"
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="fan@cricorbit.live"
                className="input-field"
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold text-ink-secondary mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-field"
                required
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500 dark:text-rose-300"
              >
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
              <LogIn className="h-4 w-4" />
              {submitting ? "Signing in…" : "Log in"}
            </button>
          </form>

          <p className="text-center text-xs text-ink-muted">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="text-brand-text font-bold hover:underline">
              Create one now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
