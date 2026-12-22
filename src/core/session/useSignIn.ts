"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Posts to a route that opens a session and, on success, moves on to the welcome page. */
export function useSignIn<Action extends string>() {
  const router = useRouter();
  const [pending, setPending] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function signIn(action: Action, path: string, data?: object) {
    setPending(action);
    setError(null);
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data ?? {}),
      });
      if (response.ok) {
        router.replace("/bienvenida");
        router.refresh();
        return; // Stays busy until the page changes.
      }
      const body = await response.json().catch(() => null);
      setError(body?.error ?? "Algo falló. Intenta de nuevo.");
    } catch {
      setError("No hay conexión. Revisa tu internet e intenta de nuevo.");
    }
    setPending(null);
  }

  return { signIn, pending, error };
}
