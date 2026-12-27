import { teamColorGradient, teamStripes } from "../utils/format";

export default function TeamBadge({ shortCode, size = "md", ring = false }) {
  const code = (shortCode || "TM").slice(0, 3).toUpperCase();
  const stripes = teamStripes(code);

  const dims =
    size === "xl"
      ? "h-16 w-16 text-lg rounded-2xl"
      : size === "lg"
      ? "h-12 w-12 text-sm rounded-2xl"
      : size === "sm"
      ? "h-8 w-8 text-[10px] rounded-lg"
      : "h-10 w-10 text-xs rounded-xl";

  return (
    <div
      className={`relative shrink-0 overflow-hidden flex items-center justify-center font-display font-extrabold text-white shadow-md bg-gradient-to-br ${teamColorGradient(
        code
      )} ${dims} ${ring ? "ring-2 ring-white/25 dark:ring-white/15" : ""}`}
      aria-hidden="true"
    >
      {/* Subtle glossy bevel */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-black/25 pointer-events-none" />
      <span className="relative z-10 tracking-tight drop-shadow-sm">{code}</span>
      {/* Subtle flag-inspired ribbon bar */}
      <div className="absolute inset-x-0 bottom-0 h-[4px] flex opacity-95">
        {stripes.map((hex, i) => (
          <span key={i} className="flex-1" style={{ backgroundColor: hex }} />
        ))}
      </div>
    </div>
  );
}
