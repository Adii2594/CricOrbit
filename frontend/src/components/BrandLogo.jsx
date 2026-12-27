export default function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative h-10 w-10 rounded-2xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 flex items-center justify-center shadow-glow shrink-0 overflow-hidden">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-6 w-6 text-slate-950"
          aria-hidden="true"
        >
          {/* Cricket stumps */}
          <path
            d="M11 25V9M16 25V7.5M21 25V9"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Bails */}
          <path
            d="M10.5 7.5L15.5 6.8M16.5 6.8L21.5 7.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Kinetic ball arc */}
          <path
            d="M5 17C10.5 11.5 20.5 11 27 15.5"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.92"
          />
          <circle cx="24.5" cy="14" r="3" fill="#FFFFFF" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display font-extrabold text-[19px] tracking-tight text-ink">
              CricOrbit
            </span>
          </div>
          <div className="flex items-center gap-1.5 -mt-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse-live" />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-text">
              Live Arena
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
