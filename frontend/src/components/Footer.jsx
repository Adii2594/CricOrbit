import { Link } from "react-router-dom";

const GROUPS = [
  ["Features", [["/live", "Live Matches"], ["/predictions", "Predictions"], ["/leaderboard", "Leaderboard"], ["/chat", "Fan Chat"], ["/ask", "Ask the Match"]]],
  ["Krikbuzz", [["/about", "About"], ["/contact", "Contact"], ["/privacy", "Privacy Policy"], ["/terms", "Terms and Conditions"]]],
];

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-blue-900/60 px-4 py-8 pb-24 lg:pb-8 text-sm text-slate-400">
      <div className="grid gap-6 sm:grid-cols-3">
        <p><b className="block text-base text-slate-50">Krikbuzz <span className="text-cyan-400">Live</span></b>Every ball. Every moment. Every fan.</p>
        {GROUPS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <b className="text-slate-200">{title}</b>
            <ul className="mt-2 space-y-1">{links.map(([to, label]) => <li key={to}><Link to={to} className="hover:text-cyan-300">{label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
