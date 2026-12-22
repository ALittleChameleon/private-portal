import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import styles from "./PageLayout.module.css";

type Props = {
  userName: string;
  /** Small line above the title: the module or area. */
  section: string;
  title: string;
  lead: string;
  /** Beside the title, such as figures. */
  aside?: ReactNode;
  children: ReactNode;
};

/** Inner pages: top bar, band with the title, and content. */
export function PageLayout({ userName, section, title, lead, aside, children }: Props) {
  return (
    <>
      <AppHeader userName={userName} />
      <div className={styles.intro}>
        <div className={styles.introContent}>
          <div>
            <p className={styles.eyebrow}>{section}</p>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.lead}>{lead}</p>
          </div>
          {aside}
        </div>
      </div>
      <main className={styles.content}>{children}</main>
    </>
  );
}
