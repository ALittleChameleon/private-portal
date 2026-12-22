"use client";

import { useState } from "react";
import type { Zone } from "@/core/access/roles";
import { LEVEL_NAMES } from "@/core/access/roles";
import { Avatar } from "@/core/components/Avatar";
import { TextInput } from "@/core/components/TextInput";
import { BUILT_MODULES } from "@/core/modules";
import type { PortalUser } from "@/core/users/users";
import { UserEditor } from "./UserEditor";
import { moduleColor } from "./moduleColor";
import styles from "./admin.module.css";

type Props = { users: PortalUser[]; zones: Zone[]; currentUserId: string };

/** Lowercase and without accents, so "matias" finds "Matías". */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/** The roles cell: one tag per module with a level, so it grows with the modules. */
function Roles({ user }: { user: PortalUser }) {
  return <span className={styles.rolesCell}>{rolesOf(user)}</span>;
}

function rolesOf(user: PortalUser) {
  if (user.isAdmin) return <span className={styles.fullAccess}>Acceso total</span>;

  const roles = BUILT_MODULES.flatMap(({ id, name }) => {
    const level = user.levels[id];
    return level ? [{ id, name, level: LEVEL_NAMES[level] }] : [];
  });
  if (roles.length === 0) return <span className={styles.none}>Sin roles</span>;

  return (
    <ul className={styles.roles}>
      {roles.map(({ id, name, level }) => (
        <li key={id} className={styles.role} style={moduleColor(id)}>
          <span className={styles.roleModule}>{name}</span>
          {level}
        </li>
      ))}
    </ul>
  );
}

export function UserList({ users, zones, currentUserId }: Props) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<PortalUser | null>(null);

  const term = normalize(search);
  const visible = users.filter(({ name, username }) => normalize(`${name} ${username}`).includes(term));

  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <TextInput
            label="Buscar por nombre o usuario"
            hideLabel
            placeholder="Buscar por nombre o usuario"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            autoComplete="off"
          />
        </div>
        <p className={styles.count} aria-live="polite">
          {term ? `${visible.length} de ${users.length} usuarios` : `${users.length} usuarios`}
        </p>
      </div>

      <div className={styles.table}>
        <div className={styles.header} aria-hidden>
          <span>Nombre</span>
          <span>Usuario</span>
          <span>Roles</span>
        </div>
        {visible.length === 0 ? (
          <p className={styles.empty}>Nadie coincide con “{search.trim()}”.</p>
        ) : (
          <ul>
            {visible.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  className={styles.row}
                  aria-haspopup="dialog"
                  onClick={() => setEditing(user)}
                >
                  <span className={styles.person}>
                    <Avatar name={user.name} />
                    <span className={styles.name}>
                      {user.name}
                      {user.id === currentUserId && <span className={styles.you}> (tú)</span>}
                    </span>
                  </span>
                  <span className={styles.username}>{user.username}</span>
                  <Roles user={user} />
                  <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden>
                    <path d="m9 5 7 7-7 7" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {editing && (
        <UserEditor
          user={editing}
          zones={zones}
          isSelf={editing.id === currentUserId}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
