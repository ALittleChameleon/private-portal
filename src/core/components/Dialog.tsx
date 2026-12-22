"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import styles from "./Dialog.module.css";

type Props = {
  title: string;
  /** Short line under the title. */
  subtitle?: string;
  /** Shown before the title, such as an avatar. */
  icon?: ReactNode;
  size?: "m" | "l";
  onClose: () => void;
  children: ReactNode;
};

/** Modal window. It is open for as long as it is mounted; Escape calls onClose. */
export function Dialog({ title, subtitle, icon, size = "m", onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${styles[size]}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className={styles.header}>
        {icon}
        <div>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </header>
      <div className={styles.body}>{children}</div>
    </dialog>
  );
}
