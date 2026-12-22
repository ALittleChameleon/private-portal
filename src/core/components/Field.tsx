import { useId, type ReactNode } from "react";
import styles from "./Field.module.css";

export type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  /** Only for screen readers, when the context already names the field. */
  hideLabel?: boolean;
};

/** What every input must put on its control to be tied to its label and messages. */
export type ControlProps = {
  id: string;
  className: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

/**
 * Base of every input in the platform: label, hint and error.
 * Each type (text, password and, later on, number, select, date...) only brings
 * its own control, so restyling this component restyles them all.
 */
export function Field({
  label,
  hint,
  error,
  hideLabel,
  children,
}: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const id = useId();
  const message = error ?? hint;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={hideLabel ? styles.hiddenLabel : styles.label}>
        {label}
      </label>
      {children({
        id,
        className: styles.control,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": message ? `${id}-message` : undefined,
      })}
      {message && (
        <p id={`${id}-message`} className={error ? styles.error : styles.hint}>
          {message}
        </p>
      )}
    </div>
  );
}
