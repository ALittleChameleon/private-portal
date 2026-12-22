import { ButtonLink } from "@/core/components/Button";
import { getFleet } from "@/core/integrations/deere/fleet";
import { MachineCard } from "./MachineCard";
import { toMachines } from "./machines";
import styles from "./machines.module.css";
import { RefreshButton } from "./RefreshButton";

const CONNECT_PATH = "/api/integrations/deere/connect";

const time = new Intl.DateTimeFormat("es-CL", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Santiago",
});

/** The machines or, if there is no data, why. Only `canConnect` sees how to fix it. */
export async function MachineList({ canConnect }: { canConnect: boolean }) {
  const fleet = await getFleet();

  if (fleet.status === "ok") {
    const now = new Date();
    return (
      <>
        <div className={styles.toolbar}>
          <p>
            Consultado a las {time.format(fleet.readAt)}. John Deere publica datos nuevos cada hora.
          </p>
          <RefreshButton />
        </div>
        <ul className={styles.machines}>
          {toMachines(fleet.equipment, now).map((machine) => (
            <MachineCard key={machine.pin} machine={machine} now={now} />
          ))}
        </ul>
        {canConnect && (
          <p className={styles.account}>
            <a href={CONNECT_PATH}>Conectar otra cuenta de John Deere</a>
          </p>
        )}
      </>
    );
  }

  if (fleet.status === "unavailable") {
    return (
      <div className={styles.panel}>
        <p>John Deere no está respondiendo. Intenta de nuevo en unos minutos.</p>
        <RefreshButton />
      </div>
    );
  }
  if (!canConnect) {
    return <p className={styles.panel}>Los datos de las máquinas todavía no están disponibles.</p>;
  }
  if (fleet.status === "not-configured") {
    return (
      <p className={styles.panel}>
        Faltan las credenciales de John Deere: completa las variables DEERE_ del ambiente.
      </p>
    );
  }
  return (
    <div className={styles.panel}>
      <p>
        Para ver las máquinas, inicia sesión en John Deere con la cuenta de la empresa y autoriza al
        portal.
      </p>
      <ButtonLink href={CONNECT_PATH}>Conectar John Deere</ButtonLink>
    </div>
  );
}
