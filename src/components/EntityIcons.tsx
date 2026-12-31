/**
 * Compact inline SVG icons matching the canvas submarine, bottle, and sea mine
 * so the start screen legend and HUD share one cohesive cartoon art style.
 */

export function SubmarineIcon({ className = 'h-7 w-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true">
      <rect x="27" y="4" width="4" height="10" rx="1.5" fill="#7C93A8" stroke="#15304A" strokeWidth="2" />
      <rect x="26" y="2" width="10" height="5" rx="2" fill="#F25041" stroke="#15304A" strokeWidth="1.8" />
      <path d="M10 20 L4 11 L7 20 L4 29 Z" fill="#F25041" stroke="#15304A" strokeWidth="2" strokeLinejoin="round" />
      <path d="M21 15 L23 8 Q24 6 27 6 L37 6 Q40 6 41 8 L43 15 Z" fill="#FFC928" stroke="#15304A" strokeWidth="2" />
      <ellipse cx="34" cy="23" rx="23" ry="12" fill="#FFC928" stroke="#15304A" strokeWidth="2.2" />
      <rect x="12" y="27" width="44" height="3.5" rx="1.5" fill="#F25041" />
      <circle cx="26" cy="21" r="4" fill="#9AEBFF" stroke="#15304A" strokeWidth="2" />
      <circle cx="38" cy="21" r="4.3" fill="#9AEBFF" stroke="#15304A" strokeWidth="2" />
    </svg>
  );
}

export function BottleIcon({ className = 'h-7 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 48" className={className} aria-hidden="true">
      <rect x="10.5" y="3" width="11" height="6" rx="2" fill="#2563EB" stroke="#0D4B6E" strokeWidth="2" />
      <path
        d="M11 9 L21 9 L21.5 14 Q25.5 17 25 22 L25 39 Q25 44 20 44 L12 44 Q7 44 7 39 L7 22 Q6.5 17 10.5 14 Z"
        fill="#D6F6FF"
        stroke="#0D4B6E"
        strokeWidth="2.2"
      />
      <rect x="8" y="23" width="16" height="9" fill="#38BDF8" stroke="#0D4B6E" strokeWidth="1.6" />
      <rect x="8" y="26.5" width="16" height="2.4" fill="#FFFFFF" />
      <line x1="11.5" y1="18" x2="11.5" y2="38" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SeaMineIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <g key={deg} transform={`translate(22 22) rotate(${deg})`}>
          <path d="M-2.4 -11 L-1.2 -17.5 L1.2 -17.5 L2.4 -11 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="0" cy="-17.5" r="2" fill="#EF4444" stroke="#0F172A" strokeWidth="1.2" />
        </g>
      ))}
      <circle cx="22" cy="22" r="11.5" fill="#334155" stroke="#0F172A" strokeWidth="2.2" />
      <circle cx="22" cy="22" r="4.5" fill="#EF4444" stroke="#0F172A" strokeWidth="1.6" />
      <circle cx="18" cy="17" r="2.2" fill="#94A3B8" opacity="0.6" />
    </svg>
  );
}
