import type { ComponentProps } from "react";
import styles from "./Button.module.css";

type Props = ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "subtle";
  /** Blocks the button and announces it as busy. */
  loading?: boolean;
};

/** Looks like a button but navigates, with a full page load, to a route that redirects. */
export function ButtonLink({
  variant = "primary",
  className,
  ...rest
}: ComponentProps<"a"> & Pick<Props, "variant">) {
  return (
    <a
      {...rest}
      className={[styles.button, styles.link, styles[variant], className].filter(Boolean).join(" ")}
    />
  );
}

export function Button({
  variant = "primary",
  loading = false,
  type = "button",
  disabled,
  className,
  ...rest
}: Props) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[styles.button, styles[variant], className].filter(Boolean).join(" ")}
    />
  );
}
