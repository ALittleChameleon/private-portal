import Link from "next/link";
import type { CSSProperties } from "react";
import type { AvailableModule } from "@/core/modules";
import { ModuleIllustration } from "./ModuleIllustration";
import styles from "./ModuleTile.module.css";

export function ModuleTile({ item }: { item: AvailableModule }) {
  const colors = {
    "--tile-background": `var(--module-${item.id})`,
    "--tile-text": `var(--module-${item.id}-text)`,
    "--machine-tank": `var(--module-${item.id}-tank, var(--color-primary))`,
  } as CSSProperties;

  return (
    <Link href={item.path} className={styles.tile} style={colors}>
      <ModuleIllustration id={item.id} className={styles.illustration} />
      <span className={styles.caption}>
        <span className={styles.name}>{item.name}</span>
        <span className={styles.description}>{item.description}</span>
      </span>
    </Link>
  );
}
