"use client";

import { useState, type ComponentProps } from "react";
import { Field, type FieldProps } from "./Field";
import styles from "./PasswordInput.module.css";

type Props = FieldProps & Omit<ComponentProps<"input">, "id" | "className" | "type">;

export function PasswordInput({ label, hint, error, hideLabel, ...input }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <Field label={label} hint={hint} error={error} hideLabel={hideLabel}>
      {(control) => (
        <div className={styles.wrapper}>
          <input
            {...input}
            {...control}
            className={`${control.className} ${styles.input}`}
            type={visible ? "text" : "password"}
          />
          <button
            type="button"
            className={styles.toggle}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-controls={control.id}
            onClick={() => setVisible(!visible)}
          >
            {visible ? "Ocultar" : "Mostrar"}
          </button>
        </div>
      )}
    </Field>
  );
}
