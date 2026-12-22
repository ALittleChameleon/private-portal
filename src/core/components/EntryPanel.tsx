import type { ReactNode } from "react";
import { Logo } from "./Logo";
import styles from "./EntryPanel.module.css";

/** Shared structure of the signed-out screens: logo plus a panel with a form. */
export function EntryPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className={styles.page}>
      <Logo className={styles.logo} />
      <section className={styles.panel}>
        <h1 className={styles.title}>{title}</h1>
        {children}
      </section>
    </main>
  );
}
