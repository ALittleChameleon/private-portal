import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin } from "@/core/access/permissions";
import { Logo } from "@/core/components/Logo";
import { SignOutButton } from "@/core/components/SignOutButton";
import { modulesFor } from "@/core/modules";
import { requireSession } from "@/core/session/session";
import { ModuleTile } from "./ModuleTile";
import styles from "./welcome.module.css";

export const metadata: Metadata = { title: "Bienvenida" };

const NO_MODULES_MESSAGE = {
  user: "Tu cuenta todavía no tiene módulos asignados. Pide acceso a un administrador.",
  guest: "Como invitado no tienes módulos asignados. Para trabajar, sal y entra con tu cuenta.",
};

export default async function WelcomePage() {
  const session = await requireSession();
  const modules = modulesFor(session);

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <Logo className={styles.logo} />
        <nav className={styles.actions}>
          {isAdmin(session.grants) && <Link href="/administracion">Usuarios</Link>}
          <SignOutButton />
        </nav>
      </header>
      <main className={styles.content}>
        <div>
          <h1 className={styles.greeting}>Hola, {session.name}</h1>
          <p className={styles.prompt}>
            {modules.length > 0
              ? "Elige el módulo en que vas a trabajar."
              : NO_MODULES_MESSAGE[session.type]}
          </p>
        </div>
        <ul className={styles.modules}>
          {modules.map((item) => (
            <li key={item.id}>
              <ModuleTile item={item} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
