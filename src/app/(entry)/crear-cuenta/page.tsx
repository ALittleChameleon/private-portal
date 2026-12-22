import type { Metadata } from "next";
import { EntryPanel } from "@/core/components/EntryPanel";
import { SignUpForm } from "./SignUpForm";

export const metadata: Metadata = { title: "Crear una cuenta" };

export default function SignUpPage() {
  return (
    <EntryPanel title="Crear una cuenta">
      <SignUpForm />
    </EntryPanel>
  );
}
