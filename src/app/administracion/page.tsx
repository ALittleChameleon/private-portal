import type { Metadata } from "next";
import { PageLayout } from "@/core/components/PageLayout";
import { requireAdmin } from "@/core/session/session";
import { listUsers, listZones } from "@/core/users/users";
import { UserList } from "./UserList";
import styles from "./admin.module.css";

export const metadata: Metadata = { title: "Usuarios y roles" };

export default async function AdminPage() {
  const session = await requireAdmin();
  const [users, zones] = await Promise.all([listUsers(), listZones()]);

  const stats = [
    { label: "Usuarios", value: users.length, tone: styles.statPrimary },
    {
      label: "Super administradores",
      value: users.filter((user) => user.isAdmin).length,
      tone: styles.statAccent,
    },
    {
      label: "Sin roles",
      value: users.filter((user) => !user.isAdmin && Object.keys(user.levels).length === 0)
        .length,
      tone: styles.statYellow,
    },
  ];

  return (
    <PageLayout
      userName={session.name}
      section="Administración"
      title="Usuarios y roles"
      lead="Elige quién entra a cada módulo y con qué nivel."
      aside={
        <dl className={styles.stats}>
          {stats.map(({ label, value, tone }) => (
            <div key={label} className={`${styles.stat} ${tone}`}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      }
    >
      <UserList users={users} zones={zones} currentUserId={session.id} />
    </PageLayout>
  );
}
