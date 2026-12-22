import type { ReactElement } from "react";
import type { ModuleId } from "@/core/access/permissions";
import { Sweeper, WheelLoader } from "@/core/scene/machines";

type Drawing = (props: { className?: string }) => ReactElement;

/** Signed contract. */
const Contract: Drawing = ({ className }) => (
  <svg viewBox="24 0 200 138" className={className} aria-hidden>
    <path d="M62 4h62l28 28v102H62z" fill="var(--color-surface)" />
    <path d="M124 4v28h28z" fill="var(--machine-rim)" />
    <path
      d="M78 34h34M78 50h58M78 66h58"
      stroke="var(--color-brand)"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M78 106q12-22 20-6t18-4 22 2"
      fill="none"
      stroke="var(--color-link)"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path d="M138 98l34-42 12 10-34 42-16 6z" fill="var(--color-brand)" />
    <path d="M164 65l12 10" stroke="var(--color-accent-yellow)" strokeWidth="4" />
  </svg>
);

/** Hard hat and cone. */
const SafetyGear: Drawing = ({ className }) => (
  <svg viewBox="0 0 220 138" className={className} aria-hidden>
    <path d="M20 112q0-74 66-74t66 74z" fill="var(--machine-body)" />
    <path d="M72 38q0-10 14-10t14 10l4 74H68z" fill="var(--machine-shade)" />
    <path d="M8 112h170q0 14-16 14H22q-14 0-14-14z" fill="var(--machine-cabin)" />
    <path d="M182 50h10l20 78h-50z" fill="var(--illustration-cone)" />
    <path d="M176 74h22l5 18h-32z" fill="var(--machine-cabin)" />
    <rect x="152" y="126" width="66" height="10" rx="3" fill="var(--illustration-cone)" />
  </svg>
);

const DRAWINGS: Record<ModuleId, Drawing> = {
  maintenance: WheelLoader,
  services: Sweeper,
  commercial: Contract,
  safety: SafetyGear,
};

export function ModuleIllustration({ id, className }: { id: ModuleId; className?: string }) {
  const Drawing = DRAWINGS[id];
  return <Drawing className={className} />;
}
