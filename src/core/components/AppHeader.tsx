import Image from "next/image";
import Link from "next/link";
import styles from "./AppHeader.module.css";
import { SignOutButton } from "./SignOutButton";

/** Top bar of the inner pages. */
export function AppHeader({ userName }: { userName: string }) {
  return (
    <header className={styles.header}>
      <Link href="/bienvenida" className={styles.home}>
        <Image
          src="/brand/portal-dark.svg"
          alt="Portal Río Loa, inicio"
          width={913}
          height={238}
          className={styles.logo}
          priority
          unoptimized
        />
      </Link>
      <div className={styles.account}>
        <span className={styles.name}>{userName}</span>
        <Link href="/bienvenida">Módulos</Link>
        <SignOutButton />
      </div>
    </header>
  );
}
