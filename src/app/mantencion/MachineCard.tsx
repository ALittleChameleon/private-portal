import type { Machine } from "./machines";
import styles from "./machines.module.css";

const LOCALE = "es-CL";
const STATUS = {
  current: { label: "Al día", tone: styles.current },
  "no-signal": { label: "Sin señal", tone: styles.noSignal },
  "no-data": { label: "Sin datos", tone: styles.noData },
};

const decimal = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  useGrouping: "always",
});
const whole = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const dateTime = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Santiago",
});
const relative = new Intl.RelativeTimeFormat("es", { numeric: "always" });

function timeAgo(date: Date, now: Date) {
  const minutes = Math.max(0, Math.round((now.getTime() - date.getTime()) / 60_000));
  if (minutes < 1) return "recién";
  if (minutes < 60) return relative.format(-minutes, "minute");
  if (minutes < 48 * 60) return relative.format(-Math.round(minutes / 60), "hour");
  return relative.format(-Math.round(minutes / (24 * 60)), "day");
}

export function MachineCard({ machine, now }: { machine: Machine; now: Date }) {
  const { name, model, operatingHours: hours, tankPercent: tank } = machine;
  const status = STATUS[machine.status];

  return (
    <li className={styles.machine}>
      <div className={styles.heading}>
        <div>
          <h2 className={styles.name}>{name}</h2>
          {model && <p className={styles.model}>Modelo {model}</p>}
        </div>
        <span className={`${styles.status} ${status.tone}`}>{status.label}</span>
      </div>

      {hours ? (
        <>
          <dl className={styles.values}>
            <div className={styles.wide}>
              <dt>Horómetro</dt>
              <dd className={styles.hours}>{decimal.format(hours.value)} h</dd>
            </div>
            <div className={styles.wide}>
              <dt>Estanque</dt>
              <dd className={styles.tank}>
                {tank ? (
                  <>
                    <span className={styles.level} aria-hidden>
                      <span style={{ width: `${Math.min(tank.value, 100)}%` }} />
                    </span>
                    {whole.format(tank.value)} %
                  </>
                ) : (
                  "Sin dato"
                )}
              </dd>
            </div>
            <div>
              <dt>Horas en ralentí</dt>
              <dd>
                {machine.idlePercent === null
                  ? "Sin dato"
                  : `${whole.format(machine.idlePercent)} %`}
              </dd>
            </div>
            <div>
              <dt>Consumo promedio</dt>
              <dd>
                {machine.litresPerHour === null
                  ? "Sin dato"
                  : `${decimal.format(machine.litresPerHour)} L/h`}
              </dd>
            </div>
          </dl>
          <p className={styles.updated}>
            Último dato {timeAgo(hours.at, now)} ({dateTime.format(hours.at)})
          </p>
        </>
      ) : (
        <p className={styles.missing}>John Deere no está recibiendo datos de esta máquina.</p>
      )}
    </li>
  );
}
