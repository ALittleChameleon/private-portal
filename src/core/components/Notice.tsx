import type { ReactNode } from "react";
import styles from "./Notice.module.css";

export function Notice({ type, children }: { type: "critical" | "info"; children: ReactNode }) {
  return (
    <p
      role={type === "critical" ? "alert" : "status"}
      className={`${styles.notice} ${styles[type]}`}
    >
      {children}
    </p>
  );
}
