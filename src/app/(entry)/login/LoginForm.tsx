"use client";

import Link from "next/link";
import type { SubmitEvent } from "react";
import { Button } from "@/core/components/Button";
import styles from "@/core/components/Form.module.css";
import { Notice } from "@/core/components/Notice";
import { PasswordInput } from "@/core/components/PasswordInput";
import { TextInput } from "@/core/components/TextInput";
import { useSignIn } from "@/core/session/useSignIn";

export function LoginForm() {
  const { signIn, pending, error } = useSignIn<"account" | "guest">();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    signIn("account", "/api/core/session", {
      username: data.get("username"),
      password: data.get("password"),
    });
  }

  return (
    <>
      <form className={styles.form} onSubmit={handleSubmit}>
        <TextInput
          label="Usuario"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <PasswordInput
          label="Contraseña"
          name="password"
          autoComplete="current-password"
          required
        />
        {error && <Notice type="critical">{error}</Notice>}
        <Button type="submit" loading={pending === "account"} disabled={pending !== null}>
          {pending === "account" ? "Ingresando…" : "Iniciar sesión"}
        </Button>
      </form>
      <div className={styles.alternatives}>
        <Button
          variant="secondary"
          loading={pending === "guest"}
          disabled={pending !== null}
          onClick={() => signIn("guest", "/api/core/session/guest")}
        >
          Entrar como invitado
        </Button>
        <p className={styles.note}>
          ¿No tienes cuenta? <Link href="/crear-cuenta">Crear una cuenta</Link>
        </p>
      </div>
    </>
  );
}
