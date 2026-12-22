"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./Button";

export function SignOutButton() {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "pending" | "failed">("idle");

  async function signOut() {
    setStatus("pending");
    const response = await fetch("/api/core/session", { method: "DELETE" }).catch(() => null);
    if (!response?.ok) return setStatus("failed");
    router.replace("/login");
    router.refresh();
  }

  return (
    <Button variant="subtle" loading={status === "pending"} onClick={signOut}>
      {status === "failed" ? "No se pudo salir. Reintentar" : "Salir"}
    </Button>
  );
}
