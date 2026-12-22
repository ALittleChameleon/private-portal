import { DumpTruck, Sweeper } from "./machines";
import { FallingSand, GroundSand } from "./Sand";
import styles from "./Scene.module.css";

/**
 * Backdrop of the sign-in and welcome pages: a dump truck drops sand along the
 * road and a sweeper follows to clean it up. Decorative; it stays still when
 * the system asks for reduced motion.
 */
export function Scene() {
  return (
    <div className={styles.scene} aria-hidden>
      <div className={styles.road}>
        <GroundSand className={styles.sand} />
        <div className={`${styles.vehicle} ${styles.truck}`}>
          <div className={styles.cover} />
          <FallingSand className={styles.spill} />
          <DumpTruck className={styles.machine} />
        </div>
        <div className={`${styles.vehicle} ${styles.sweeper}`}>
          <div className={styles.cover} />
          <Sweeper className={styles.machine} />
        </div>
      </div>
    </div>
  );
}
