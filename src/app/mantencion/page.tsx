import type { Metadata } from "next";
import { Suspense } from "react";
import { isAdmin } from "@/core/access/permissions";
import { Notice } from "@/core/components/Notice";
import { PageLayout } from "@/core/components/PageLayout";
import { requireModule } from "@/core/session/session";
import type { ConnectionResult } from "../api/integrations/deere/state";
import { MachineList } from "./MachineList";
import styles from "./machines.module.css";

export const metadata: Metadata = { title: "Máquinas" };

const RESULTS: Record<ConnectionResult, { type: "info" | "critical"; text: string }> = {
  connected: { type: "info", text: "John Deere quedó conectado." },
  denied: { type: "critical", text: "John Deere no autorizó la conexión." },
  failed: { type: "critical", text: "No se pudo conectar con John Deere. Intenta de nuevo." },
  "not-configured": {
    type: "critical",
    text: "Faltan las credenciales de John Deere en la configuración del portal.",
  },
};

/** Open to everyone in the portal, guests included. */
export default async function MaintenancePage({ searchParams }: PageProps<"/mantencion">) {
  const session = await requireModule("maintenance");
  const { deere } = await searchParams;
  const canConnect = isAdmin(session.grants);
  const result =
    canConnect && typeof deere === "string" && Object.hasOwn(RESULTS, deere)
      ? RESULTS[deere as ConnectionResult]
      : null;

  return (
    <PageLayout
      userName={session.name}
      section="Mantención"
      title="Máquinas"
      lead="Último dato que envió cada máquina John Deere."
    >
      {result && <Notice type={result.type}>{result.text}</Notice>}
      <Suspense fallback={<p className={styles.panel}>Consultando a John Deere…</p>}>
        <MachineList canConnect={canConnect} />
      </Suspense>
    </PageLayout>
  );
}
