import { Scene } from "@/core/scene/Scene";

/** Sign-in and welcome share the scene, which keeps running when moving between them. */
export default function EntryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Scene />
      {children}
    </>
  );
}
