"use client";

import { useState, useTransition } from "react";
import { Button } from "@/core/components/Button";
import type { RefreshResult } from "@/core/integrations/deere/fleet";
import { refreshMachines } from "./actions";
import styles from "./machines.module.css";

const MESSAGES: Record<RefreshResult, string> = {
  updated: "Consulta lista.",
  recent: "Se consultó hace menos de un minuto.",
  failed: "John Deere no respondió. Intenta de nuevo.",
};

export function RefreshButton() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function update() {
    setMessage("");
    startTransition(async () => {
      const result = await refreshMachines().catch((): RefreshResult => "failed");
      startTransition(() => setMessage(MESSAGES[result]));
    });
  }

  return (
    <div className={styles.refresh}>
      <span role="status">{message}</span>
      <Button variant="secondary" loading={pending} onClick={update}>
        {pending ? "Actualizando…" : "Actualizar"}
      </Button>
    </div>
  );
}
