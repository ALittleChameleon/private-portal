import styles from "./machines.module.css";

/*
 * Río Loa machinery, drawn with the --machine-* tokens.
 * Every vehicle faces right and rests its wheels on the bottom edge.
 */

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={styles.wheel}>
        <circle r={r} fill="var(--machine-wheel)" />
        <circle r={r * 0.52} fill="var(--machine-rim)" />
        <circle r={r * 0.16} fill="var(--machine-wheel)" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <circle
            key={angle}
            r={r * 0.07}
            cy={-r * 0.34}
            transform={`rotate(${angle})`}
            fill="var(--machine-wheel)"
          />
        ))}
      </g>
    </g>
  );
}

/** Dump truck loaded with sand. */
export function DumpTruck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 284 138" className={className} aria-hidden>
      <path d="M28 34q22-20 44-14 18-16 42-6 26-8 40 8 14-2 22 12z" fill="var(--scene-sand)" />
      <path d="M6 30h184l8 10-12 52H30z" fill="var(--machine-body)" />
      <path d="M6 30h184l8 10H9z" fill="var(--machine-shade)" />
      <path d="M58 46l6 40M98 46l3 40M140 46l-2 40" stroke="var(--machine-shade)" strokeWidth="5" />
      <rect x="28" y="92" width="240" height="12" rx="3" fill="var(--machine-wheel)" />
      <path d="M204 40h36q9 0 13 10l13 30q6 2 6 8v14h-68z" fill="var(--machine-cabin)" />
      <path d="M216 50h22q5 0 7 5l9 23h-38z" fill="var(--machine-glass)" />
      <path d="M204 88h68v14h-68z" fill="var(--machine-tank)" />
      <rect x="264" y="84" width="8" height="8" rx="2" fill="var(--machine-body)" />
      <Wheel x={58} y={115} r={22} />
      <Wheel x={108} y={115} r={22} />
      <Wheel x={234} y={115} r={22} />
    </svg>
  );
}

/** Road sweeper: the industrial sweeping service. */
export function Sweeper({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 264 134" className={className} aria-hidden>
      <path d="M20 22h140q12 0 18 10l10 18v48H10V32q0-10 10-10z" fill="var(--machine-tank)" />
      <path
        d="M10 74q44-26 88-8t90-12v12q-46 24-90 8t-88 10z"
        fill="var(--machine-cabin)"
        opacity="0.9"
      />
      <rect x="46" y="12" width="54" height="10" rx="4" fill="var(--machine-wheel)" />
      <rect x="12" y="96" width="238" height="10" rx="3" fill="var(--machine-wheel)" />
      <path d="M194 32h32q9 0 12 10l12 34q4 2 4 8v16h-60z" fill="var(--machine-cabin)" />
      <path d="M204 42h20q5 0 7 5l9 27h-36z" fill="var(--machine-glass)" />
      <rect x="204" y="22" width="16" height="10" rx="4" fill="var(--machine-body)" />
      <path d="M194 86h60v14h-60z" fill="var(--machine-body)" />
      <g className={styles.brush}>
        <path d="M118 102h36l10 30h-56z" fill="var(--machine-body)" />
        <path
          d="M124 110l-6 22M134 110l-2 22M144 110l3 22M152 110l7 22"
          stroke="var(--machine-shade)"
          strokeWidth="3"
        />
      </g>
      <Wheel x={54} y={113} r={20} />
      <Wheel x={218} y={113} r={20} />
    </svg>
  );
}

/** Wheel loader (the CF-NN machines). */
export function WheelLoader({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 250 138" className={className} aria-hidden>
      <rect x="36" y="30" width="8" height="28" rx="3" fill="var(--machine-wheel)" />
      <path d="M22 54h66v42H30q-14 0-14-14V62q0-8 6-8z" fill="var(--machine-body)" />
      <path d="M30 66h32M30 75h32" stroke="var(--machine-shade)" strokeWidth="4" strokeLinecap="round" />
      <path d="M82 12h44l10 48v36H76V18q0-6 6-6z" fill="var(--machine-body)" />
      <path d="M86 22h32l8 36H86z" fill="var(--machine-glass)" />
      <rect x="94" y="4" width="14" height="9" rx="3" fill="var(--machine-cabin)" />
      <path d="M132 64h30l12 32h-50z" fill="var(--machine-shade)" />
      <path
        d="M138 66l40 2 26 34"
        fill="none"
        stroke="var(--machine-body)"
        strokeWidth="13"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M196 72l12 4 4 30 34 18v8h-40q-18-2-20-22z" fill="var(--machine-cabin)" />
      <Wheel x={56} y={106} r={30} />
      <Wheel x={150} y={106} r={30} />
    </svg>
  );
}
