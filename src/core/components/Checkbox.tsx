import { useId, type ComponentProps } from "react";
import styles from "./Checkbox.module.css";

type Props = Omit<ComponentProps<"input">, "id" | "className" | "type"> & {
  label: string;
  hint?: string;
};

export function Checkbox({ label, hint, ...input }: Props) {
  const id = useId();
  return (
    <div className={styles.checkbox}>
      <input
        {...input}
        id={id}
        type="checkbox"
        className={styles.box}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}
