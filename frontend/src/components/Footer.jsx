import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-rail/60 mt-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
        <div className="flex items-center gap-3">
          <BrandLogo compact />
          <div>
            <span className="font-display font-bold text-ink">Krikbuzz Live</span>
            <span className="ml-2 text-ink-subtle">• Real-Time Cricket Match Centre</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <Link to="/" className="hover:text-brand-text transition font-medium">
            Matches
          </Link>
          <Link to="/matches/demo" className="hover:text-brand-text transition font-medium">
            Live Centre
          </Link>
          <Link to="/leaderboard" className="hover:text-brand-text transition font-medium">
            Leaderboard
          </Link>
          <span className="text-ink-subtle">© 2026 Krikbuzz Live • Live Cricket &amp; Predictions</span>
        </div>
      </div>
    </footer>
  );
}
