import { useEffect, useState } from 'react';

type RingState = 'idle' | 'listening' | 'speaking';

interface JarvisRingProps {
  state?: RingState;
  size?: number;
  label?: string;
}

const TICKS = Array.from({ length: 60 }, (_, i) => i);

export function JarvisRing({ state = 'idle', size = 220, label = 'J.A.R.V.I.S.' }: JarvisRingProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % 360), 50);
    return () => clearInterval(id);
  }, []);

  const accent = 'var(--color-accent)';
  const warm = 'var(--color-accent-amber)';
  const active = state !== 'idle';
  const spin = state === 'speaking' ? 3 : 0.6;

  return (
    <div
      role="img"
      aria-label={label}
      className="relative flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 200 200" width={size} height={size} className="absolute inset-0">
        <circle cx="100" cy="100" r="96" fill="var(--color-bg-secondary)" stroke="var(--color-border)" strokeWidth="1" />

        {TICKS.map((i) => {
          const a = (i * 6 * Math.PI) / 180;
          const r1 = i % 5 === 0 ? 78 : 84;
          const r2 = 92;
          return (
            <line
              key={i}
              x1={100 + Math.cos(a) * r1}
              y1={100 + Math.sin(a) * r1}
              x2={100 + Math.cos(a) * r2}
              y2={100 + Math.sin(a) * r2}
              stroke={accent}
              strokeWidth={i % 5 === 0 ? 1.4 : 0.8}
              opacity={active ? 0.85 : 0.35}
            />
          );
        })}

        <g transform={`rotate(${tick * spin} 100 100)`}>
          <circle cx="100" cy="100" r="74" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="120 340" strokeLinecap="round" opacity="0.9" />
          <circle cx="100" cy="100" r="74" fill="none" stroke={warm} strokeWidth="2.5" strokeDasharray="40 420" strokeDashoffset="-200" strokeLinecap="round" opacity="0.9" />
        </g>
        <g transform={`rotate(${-tick * spin * 1.4} 100 100)`}>
          <circle cx="100" cy="100" r="62" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="6 10" opacity="0.7" />
        </g>

        <circle cx="100" cy="100" r="46" fill="var(--color-accent-subtle)" stroke={accent} strokeWidth="1" opacity={active ? 1 : 0.6} />
        <circle cx="100" cy="100" r="30" fill="none" stroke={accent} strokeWidth="0.8" opacity="0.5" />
      </svg>

      <span
        className="relative font-mono text-[11px] tracking-[0.25em]"
        style={{ color: accent }}
      >
        {label}
      </span>

      {state !== 'idle' && (
        <span
          className="absolute bottom-[12%] left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-[0.3em] uppercase"
          style={{ color: state === 'speaking' ? warm : accent }}
        >
          ● {state === 'speaking' ? 'Speaking' : 'Listening'}
        </span>
      )}
    </div>
  );
}
