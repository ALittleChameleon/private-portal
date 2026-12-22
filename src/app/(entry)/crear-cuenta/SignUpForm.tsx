"use client";

import Link from "next/link";
import type { SubmitEvent } from "react";
import { Button } from "@/core/components/Button";
import styles from "@/core/components/Form.module.css";
import { Notice } from "@/core/components/Notice";
import { PasswordInput } from "@/core/components/PasswordInput";
import { TextInput } from "@/core/components/TextInput";
import { useSignIn } from "@/core/session/useSignIn";

export function SignUpForm() {
  const { signIn, pending, error } = useSignIn<"account">();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    signIn("account", "/api/core/accounts", {
      name: data.get("name"),
      username: data.get("username"),
      password: data.get("password"),
    });
  }

  return (
    <>
      <form className={styles.form} onSubmit={handleSubmit}>
        <TextInput label="Nombre y apellido" name="name" autoComplete="name" required />
        <TextInput
          label="Usuario"
          hint="Con él vas a iniciar sesión. Por ejemplo: crojas."
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <PasswordInput
          label="Contraseña"
          hint="Al menos 8 caracteres."
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        {error && <Notice type="critical">{error}</Notice>}
        <Button type="submit" loading={pending !== null}>
          {pending ? "Creando cuenta…" : "Crear cuenta"}
        </Button>
      </form>
      <div className={styles.alternatives}>
        <p className={styles.note}>
          ¿Ya tienes cuenta? <Link href="/login">Iniciar sesión</Link>
        </p>
      </div>
    </>
  );
}
