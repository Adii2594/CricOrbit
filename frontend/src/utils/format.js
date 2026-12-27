export function formatBallBadge(ball) {
  if (!ball) return "";
  if (ball.wickets > 0) return ball.runs > 0 ? `${ball.runs}+W` : "W";
  if (ball.extra_type === "wide") return ball.extras > 1 ? `${ball.extras}WD` : "WD";
  if (ball.extra_type === "no_ball") return ball.runs > 0 ? `${ball.runs}+NB` : "NB";
  if (ball.extra_type === "bye") return `${ball.extras}B`;
  if (ball.extra_type === "leg_bye") return `${ball.extras}LB`;
  return String(ball.runs ?? 0);
}

export function ballBadgeClass(badge) {
  const b = String(badge || "").toUpperCase();
  if (b.includes("W") && b !== "WD" && !b.endsWith("WD")) {
    return "bg-rose-500 text-white border-rose-400/80 shadow-sm shadow-rose-500/25";
  }
  if (b === "6" || b.startsWith("6+")) {
    return "bg-brand text-brand-ink border-brand/70 shadow-sm shadow-brand/25";
  }
  if (b === "4" || b.startsWith("4+")) {
    return "bg-sky-500 text-white border-sky-400/80 shadow-sm shadow-sky-500/25";
  }
  if (b.includes("WD") || b.includes("NB")) {
    return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40";
  }
  if (b === "0") {
    return "bg-inset text-ink-muted border-line";
  }
  return "bg-elevated text-ink border-line-strong";
}

export function formatOverBall(overNumber, ballNumber) {
  const displayOver = Math.max(0, Number(overNumber || 1) - 1);
  return `${displayOver}.${ballNumber ?? 0}`;
}

export function formatTime(isoString) {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function formatDateTime(isoString) {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function getInitials(name, fallback = "KB") {
  if (!name) return fallback;
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function teamColorGradient(shortCode) {
  const code = String(shortCode || "").toUpperCase();
  const map = {
    IND: "from-blue-600 via-sky-500 to-indigo-600",
    AUS: "from-amber-400 via-yellow-500 to-emerald-600",
    ENG: "from-rose-600 via-red-600 to-blue-800",
    SA: "from-emerald-600 via-green-600 to-amber-500",
    NZ: "from-slate-800 via-slate-700 to-slate-900",
    PAK: "from-emerald-700 via-emerald-600 to-teal-500",
    SL: "from-blue-800 via-indigo-700 to-amber-500",
    WI: "from-rose-800 via-red-900 to-amber-600",
    BAN: "from-emerald-700 via-green-700 to-rose-600",
    AFG: "from-blue-700 via-sky-600 to-rose-600",
    MI: "from-blue-600 to-sky-500",
    CSK: "from-amber-400 to-yellow-500",
    RCB: "from-rose-600 to-slate-900",
    KKR: "from-purple-700 to-amber-500",
  };
  return map[code] || "from-emerald-600 to-teal-500";
}

export function teamStripes(shortCode) {
  const code = String(shortCode || "").toUpperCase();
  const map = {
    IND: ["#FF9933", "#FFFFFF", "#138808"],
    AUS: ["#0B3D2E", "#FFCD00", "#0B3D2E"],
    ENG: ["#FFFFFF", "#CE1126", "#012169"],
    SA: ["#007749", "#FFB81C", "#E03C31"],
    NZ: ["#111827", "#FFFFFF", "#111827"],
    PAK: ["#FFFFFF", "#01411C", "#01411C"],
    SL: ["#0033A0", "#FFBE29", "#8D153A"],
    WI: ["#7B0041", "#FCD116", "#009E60"],
    BAN: ["#006A4E", "#F42A41", "#006A4E"],
    AFG: ["#000000", "#BF0000", "#009900"],
  };
  return map[code] || ["#10B981", "#38BDF8", "#0F172A"];
}

export function teamAccentHex(shortCode) {
  const code = String(shortCode || "").toUpperCase();
  const map = {
    IND: "#2563EB",
    AUS: "#D97706",
    ENG: "#E11D48",
    SA: "#059669",
    NZ: "#64748B",
    PAK: "#047857",
    SL: "#1D4ED8",
    WI: "#9F1239",
    BAN: "#059669",
    AFG: "#0284C7",
  };
  return map[code] || "#059669";
}
