import styles from "./Avatar.module.css";

/** Initials of the first two words: "Matías Poblete" → "MP". */
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toLocaleUpperCase("es-CL"))
    .join("");
}

/** Circle with someone's initials. Decorative: their name is always next to it. */
export function Avatar({ name, size = "m" }: { name: string; size?: "m" | "l" }) {
  return (
    <span className={`${styles.avatar} ${styles[size]}`} aria-hidden>
      {initials(name)}
    </span>
  );
}
