import type { ComponentProps } from "react";
import { Field, type FieldProps } from "./Field";

type Props = FieldProps & Omit<ComponentProps<"input">, "id" | "className" | "type">;

export function TextInput({ label, hint, error, hideLabel, ...input }: Props) {
  return (
    <Field label={label} hint={hint} error={error} hideLabel={hideLabel}>
      {(control) => <input {...input} {...control} type="text" />}
    </Field>
  );
}
