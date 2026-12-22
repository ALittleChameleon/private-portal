import type { ComponentProps } from "react";
import { Field, type FieldProps } from "./Field";

type Props = FieldProps &
  Omit<ComponentProps<"select">, "id" | "className" | "children"> & {
    options: { value: string; label: string }[];
  };

export function SelectInput({ label, hint, error, hideLabel, options, ...select }: Props) {
  return (
    <Field label={label} hint={hint} error={error} hideLabel={hideLabel}>
      {(control) => (
        <select {...select} {...control}>
          {options.map(({ value, label: text }) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
