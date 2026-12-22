"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import type { LevelId } from "@/core/access/permissions";
import { LEVEL_NAMES, type Access, type Zone } from "@/core/access/roles";
import { Avatar } from "@/core/components/Avatar";
import { Button } from "@/core/components/Button";
import { Checkbox } from "@/core/components/Checkbox";
import { Dialog } from "@/core/components/Dialog";
import { Notice } from "@/core/components/Notice";
import { SelectInput } from "@/core/components/SelectInput";
import { BUILT_MODULES } from "@/core/modules";
import type { PortalUser } from "@/core/users/users";
import { moduleColor } from "./moduleColor";
import styles from "./admin.module.css";

type Props = { user: PortalUser; zones: Zone[]; isSelf: boolean; onClose: () => void };

/** Select value for "none". */
const NONE = "";

const LEVEL_OPTIONS = [
  { value: NONE, label: "Sin rol" },
  ...Object.entries(LEVEL_NAMES).map(([value, label]) => ({ value, label })),
];

const TIME_ZONE = "America/Santiago";
const day = new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeZone: TIME_ZONE });
const moment = new Intl.DateTimeFormat("es-CL", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: TIME_ZONE,
});

/** Someone's profile, with their zone and their level in each module to edit. */
export function UserEditor({ user, zones, isSelf, onClose }: Props) {
  const router = useRouter();
  const [zone, setZone] = useState(user.zone);
  const [access, setAccess] = useState<Access>(() => ({
    isAdmin: user.isAdmin,
    // Every built module is sent, so "Sin rol" removes the level there.
    levels: Object.fromEntries(BUILT_MODULES.map(({ id }) => [id, user.levels[id] ?? null])),
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const response = await fetch(`/api/core/users/${user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...access, zone }),
    }).catch(() => null);

    if (response?.ok) {
      router.refresh();
      return onClose();
    }
    const body = await response?.json().catch(() => null);
    setError(body?.error ?? "No se pudieron guardar los cambios. Intenta de nuevo.");
    setSaving(false);
  }

  return (
    <Dialog
      title={user.name}
      subtitle={`Usuario: ${user.username}`}
      icon={<Avatar name={user.name} size="l" />}
      size="l"
      onClose={onClose}
    >
      <form className={styles.editor} onSubmit={save}>
        <section className={styles.section} aria-labelledby="profile-title">
          <h3 id="profile-title" className={styles.sectionTitle}>
            Información
          </h3>
          <div className={styles.profile}>
            <dl className={styles.facts}>
              <div>
                <dt>Usuario</dt>
                <dd>{user.username}</dd>
              </div>
              <div>
                <dt>Cuenta creada</dt>
                <dd>{day.format(new Date(user.createdAt))}</dd>
              </div>
              <div>
                <dt>Último ingreso</dt>
                <dd>{user.lastSignInAt ? moment.format(new Date(user.lastSignInAt)) : "Nunca"}</dd>
              </div>
            </dl>
            <SelectInput
              label="Zona"
              value={zone ?? NONE}
              options={[
                { value: NONE, label: "Sin zona" },
                ...zones.map(({ id, name }) => ({ value: id, label: name })),
              ]}
              onChange={(event) => setZone(event.target.value || null)}
            />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="modules-title">
          <h3 id="modules-title" className={styles.sectionTitle}>
            Roles por módulo
          </h3>
          <ul className={styles.modules}>
            {BUILT_MODULES.map(({ id, name, description }) => (
              <li key={id} className={styles.module} style={moduleColor(id)}>
                <div>
                  <p className={styles.moduleName}>{name}</p>
                  <p className={styles.moduleDescription}>{description}</p>
                </div>
                <SelectInput
                  label={`Nivel en ${name}`}
                  hideLabel
                  value={access.levels[id] ?? NONE}
                  options={LEVEL_OPTIONS}
                  disabled={access.isAdmin}
                  onChange={(event) =>
                    setAccess({
                      ...access,
                      levels: {
                        ...access.levels,
                        [id]: (event.target.value || null) as LevelId | null,
                      },
                    })
                  }
                />
              </li>
            ))}
          </ul>
          <div className={styles.adminOption}>
            <Checkbox
              label="Super administrador"
              hint={
                isSelf
                  ? "No puedes quitarte este rol. Otro super administrador puede hacerlo."
                  : "Acceso total a todos los módulos y a este panel."
              }
              checked={access.isAdmin}
              disabled={isSelf}
              onChange={(event) => setAccess({ ...access, isAdmin: event.target.checked })}
            />
          </div>
        </section>

        {error && <Notice type="critical">{error}</Notice>}
        <div className={styles.actions}>
          <Button variant="secondary" disabled={saving} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            {saving ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
