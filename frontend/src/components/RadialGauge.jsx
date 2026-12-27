export default function RadialGauge({
  value = 0,
  max = 15,
  label = "",
  displayValue,
  sublabel = "",
  color = "brand",
  size = 112,
}) {
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.max(0, Math.min(1, Number(value || 0) / max)) : 0;
  // Open arc gauge (260deg sweep)
  const arcFraction = 0.74;
  const arcLength = circumference * arcFraction;
  const dashOffset = arcLength * (1 - pct);

  const colorMap = {
    brand: { stroke: "rgb(var(--kb-brand))", glow: "drop-shadow(0 0 8px rgba(16,216,138,0.45))" },
    sky: { stroke: "rgb(var(--kb-sky))", glow: "drop-shadow(0 0 8px rgba(56,189,248,0.45))" },
    violet: { stroke: "rgb(var(--kb-violet))", glow: "drop-shadow(0 0 8px rgba(167,139,250,0.45))" },
    gold: { stroke: "rgb(var(--kb-gold))", glow: "drop-shadow(0 0 8px rgba(245,176,39,0.45))" },
    crimson: { stroke: "rgb(var(--kb-crimson))", glow: "drop-shadow(0 0 8px rgba(251,113,133,0.45))" },
  };
  const chosen = colorMap[color] || colorMap.brand;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
          style={{ transform: "rotate(137deg)" }}
          aria-hidden="true"
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgb(var(--kb-line))"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={chosen.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
            style={{ filter: "var(--kb-gauge-glow, none)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pt-1">
          {label && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              {label}
            </span>
          )}
          <span className="font-display font-extrabold text-xl text-ink tabular-nums leading-tight">
            {displayValue !== undefined ? displayValue : Number(value || 0).toFixed(2)}
          </span>
          {sublabel && (
            <span className="text-[10px] text-ink-subtle font-medium mt-0.5">{sublabel}</span>
          )}
        </div>
      </div>
    </div>
  );
}
