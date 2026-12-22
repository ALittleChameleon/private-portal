import Image from "next/image";

/** Portal logo. Whoever uses it sets the size, by width. */
export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/portal.svg"
      alt="Portal Río Loa"
      width={833}
      height={158}
      className={className}
      priority
      unoptimized
    />
  );
}
