export function Lotus({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      <path d="M32 6c-5 7-5 17 0 26 5-9 5-19 0-26Z" />
      <path d="M32 32c-6-3-11-10-12-20 6 2 10 9 12 20Z" />
      <path d="M32 32c6-3 11-10 12-20-6 2-10 9-12 20Z" />
      <path d="M32 33c-8 0-16-4-21-11 7-1 15 3 21 11Z" />
      <path d="M32 33c8 0 16-4 21-11-7-1-15 3-21 11Z" />
      <path d="M14 36h36" />
    </svg>
  );
}

export function Divider() {
  return (
    <div className="flex items-center justify-center gap-3 text-gold" aria-hidden>
      <span className="h-px w-16 bg-gold/60 sm:w-28" />
      <span className="size-1.5 rotate-45 bg-gold" />
      <Lotus className="h-7 w-10" />
      <span className="size-1.5 rotate-45 bg-gold" />
      <span className="h-px w-16 bg-gold/60 sm:w-28" />
    </div>
  );
}

function Flower({ x, y, r, tone }: { x: number; y: number; r: number; tone: string }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <g transform={`translate(${x} ${y})`}>
      {petals.map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.55} rx={r * 0.38} ry={r * 0.62} transform={`rotate(${a})`} className={tone} opacity="0.9" />
      ))}
      {petals.map((a) => (
        <ellipse key={`i${a}`} cx="0" cy={-r * 0.3} rx={r * 0.22} ry={r * 0.36} transform={`rotate(${a + 22})`} className="fill-rose" opacity="0.75" />
      ))}
      <circle r={r * 0.16} className="fill-gold" />
    </g>
  );
}

export function FloralCorner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 260" className={className} aria-hidden>
      <g className="stroke-gold/70" fill="none" strokeWidth="1.5">
        <path d="M0 40 C60 50 110 90 150 170" />
        <path d="M40 0 C55 60 100 110 190 140" />
      </g>
      {[[70, 62], [118, 120], [150, 80], [95, 30], [30, 110]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="14" ry="5" transform={`rotate(${35 + i * 20} ${x} ${y})`} className="fill-gold/40" />
      ))}
      <Flower x={42} y={42} r={40} tone="fill-primary" />
      <Flower x={110} y={70} r={26} tone="fill-blush" />
      <Flower x={62} y={118} r={22} tone="fill-blush" />
      <Flower x={160} y={130} r={14} tone="fill-rose" />
      <Flower x={135} y={30} r={12} tone="fill-rose" />
    </svg>
  );
}

export function Petals() {
  const items = [
    { l: "6%", d: 18, s: 0 }, { l: "22%", d: 24, s: 6 }, { l: "48%", d: 20, s: 3 },
    { l: "71%", d: 26, s: 9 }, { l: "88%", d: 22, s: 1 }, { l: "36%", d: 28, s: 12 },
  ];
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {items.map((p, i) => (
        <span key={i} className="petal absolute top-0 block h-3 w-2 rounded-[60%_0] bg-rose/60"
          style={{ left: p.l, animationDuration: `${p.d}s`, animationDelay: `${p.s}s` }} />
      ))}
    </div>
  );
}
