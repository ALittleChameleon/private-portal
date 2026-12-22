import type { Metadata } from "next";
import { EntryPanel } from "@/core/components/EntryPanel";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <EntryPanel title="Iniciar sesión">
      <LoginForm />
    </EntryPanel>
  );
}
