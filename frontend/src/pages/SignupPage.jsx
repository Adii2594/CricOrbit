import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Award, Radio, Target, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import BrandLogo from "../components/BrandLogo";

export default function SignupPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters long.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await signup(name.trim(), email.trim(), password);
      showToast(`Welcome to Krikbuzz Live, ${user.name}!`, "success");
      navigate("/matches/demo", { replace: true });
    } catch (err) {
      setError(err.userMessage || "Could not create account.");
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
                Play, predict, and climb the fan podium.
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Create your free fan profile to call over-by-over scores, unlock live chat,
                and earn accuracy badges across matches.
              </p>
            </div>
            <div className="space-y-3 pt-2">
              {[
                { icon: Target, label: "+10 pts for exact over predictions" },
                { icon: Award, label: "Personal accuracy stats & history" },
                { icon: Radio, label: "Real-time scoreboard & alerts" },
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
            Free forever • Instant fan access
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-5">
          <div className="space-y-1.5">
            <div className="lg:hidden mb-4">
              <BrandLogo />
            </div>
            <h1 className="text-2xl font-display font-extrabold text-ink">
              Create Fan Account
            </h1>
            <p className="text-sm text-ink-muted">
              Join live match commentary, predictions, and fan discussions.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="signup-name"
                className="block text-xs font-bold text-ink-secondary mb-1.5"
              >
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Mehta"
                className="input-field"
                required
              />
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-xs font-bold text-ink-secondary mb-1.5"
              >
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-bold text-ink-secondary mb-1.5"
                >
                  Password (8+ chars)
                </label>
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="signup-confirm"
                  className="block text-xs font-bold text-ink-secondary mb-1.5"
                >
                  Confirm password
                </label>
                <input
                  id="signup-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="input-field"
                  required
                />
              </div>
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
              <UserPlus className="h-4 w-4" />
              {submitting ? "Creating account…" : "Sign up"}
            </button>
          </form>

          <p className="text-center text-xs text-ink-muted">
            Already have an account?{" "}
            <Link to="/login" className="text-brand-text font-bold hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
