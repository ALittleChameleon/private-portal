import styles from "./Sand.module.css";

const GROUND_HEIGHT = 14;

type Pile = [x: number, width: number, height: number];
type Grain = [x: number, y: number, radius: number];

/**
 * Two hand-placed layers whose widths share no common multiple within a screen,
 * so the repetition goes unnoticed.
 */
const LAYERS: { id: string; width: number; piles: Pile[]; grains: Grain[] }[] = [
  {
    id: "sand-a",
    width: 347,
    piles: [[12, 30, 9], [34, 18, 5], [118, 22, 6], [196, 36, 11], [226, 20, 6], [298, 16, 4]],
    grains: [
      [6, 12, 1.2], [58, 12.5, 1.4], [66, 11, 1], [83, 12.5, 1.1], [104, 12, 1.5], [112, 9.5, 0.9],
      [147, 12.5, 1.2], [158, 12, 1], [181, 12.5, 1.5], [190, 10.5, 1], [252, 12, 1.3], [263, 12.5, 1],
      [281, 12, 1.4], [320, 12.5, 1.1], [333, 11.5, 1.3],
    ],
  },
  {
    id: "sand-b",
    width: 223,
    piles: [[66, 20, 5], [148, 26, 8]],
    grains: [
      [9, 12.5, 1], [22, 11.5, 1.3], [47, 12.5, 1.2], [58, 12, 0.9], [92, 12.5, 1.4], [101, 10.5, 0.9],
      [127, 12, 1.1], [140, 12.5, 1.4], [180, 12, 1.2], [188, 10, 0.9], [207, 12.5, 1.3],
    ],
  },
];

function pilePath([x, width, height]: Pile) {
  const top = GROUND_HEIGHT - height;
  const at = (fraction: number) => x + width * fraction;
  return `M${x} ${GROUND_HEIGHT}C${at(0.22)} ${GROUND_HEIGHT} ${at(0.3)} ${top} ${at(0.46)} ${top}S${at(0.76)} ${GROUND_HEIGHT} ${at(1)} ${GROUND_HEIGHT}z`;
}

/** Sand already on the road: small piles and loose grains. It never moves. */
export function GroundSand({ className }: { className?: string }) {
  return (
    <svg className={className} width="100%" height={GROUND_HEIGHT}>
      <defs>
        {LAYERS.map(({ id, width, piles, grains }) => (
          <pattern key={id} id={id} width={width} height={GROUND_HEIGHT} patternUnits="userSpaceOnUse">
            {piles.map((pile) => (
              <path key={pile[0]} d={pilePath(pile)} fill="var(--scene-sand)" />
            ))}
            {grains.map(([x, y, radius], index) => (
              <circle
                key={x}
                cx={x}
                cy={y}
                r={radius}
                fill={index % 3 ? "var(--scene-sand)" : "var(--scene-sand-shade)"}
              />
            ))}
          </pattern>
        ))}
      </defs>
      {LAYERS.map(({ id }) => (
        <rect key={id} width="100%" height={GROUND_HEIGHT} fill={`url(#${id})`} />
      ))}
    </svg>
  );
}

/** One handful: grains that leave the tailgate almost together and spread as they fall. */
const HANDFUL = [
  { x: 0, radius: 3.2, lag: 0 },
  { x: 5, radius: 2.2, lag: 0.04 },
  { x: -4, radius: 2.4, lag: 0.07 },
  { x: 3, radius: 1.6, lag: 0.12 },
  { x: -2, radius: 2.8, lag: 0.15 },
  { x: 7, radius: 1.5, lag: 0.2 },
  { x: -6, radius: 1.6, lag: 0.24 },
];

/** Uneven start times, in seconds, so the handfuls do not look mechanical. */
const HANDFUL_STARTS = [0, 0.42, 0.75, 1.3];

/** Sand dropping from the tailgate. Shares the dump truck's coordinate system. */
export function FallingSand({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 284 138" className={className}>
      {HANDFUL_STARTS.map((start) =>
        HANDFUL.map(({ x, radius, lag }, index) => (
          <circle
            key={`${start}-${x}`}
            className={styles.grain}
            cx={8 + x}
            cy={40}
            r={radius}
            fill={index % 3 ? "var(--scene-sand)" : "var(--scene-sand-shade)"}
            style={{ animationDelay: `${start + lag}s` }}
          />
        )),
      )}
    </svg>
  );
}
