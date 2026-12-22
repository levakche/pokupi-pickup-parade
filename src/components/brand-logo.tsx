import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";
import bagLogo from "@/assets/pokupi-bag-logo.png.asset.json";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={cn("h-10 w-10", className)} viewBox="0 0 48 48" fill="none">
      <rect width="48" height="48" rx="15" fill="currentColor" />
      <path
        d="M16 19.5h16l-1.2 15.2a3 3 0 0 1-3 2.8h-7.6a3 3 0 0 1-3-2.8L16 19.5Z"
        stroke="var(--color-primary-foreground)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M20 20v-3.2a4 4 0 0 1 8 0V20M20.5 27.5c1.9 2.1 5.1 2.1 7 0"
        stroke="var(--color-primary-foreground)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandLogo({ className, uploadedMark = false }: { className?: string; uploadedMark?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Pokupi — početna"
      className={cn("inline-flex items-center gap-2.5 text-primary", className)}
    >
      {uploadedMark ? (
        <img src={bagLogo.url} alt="" width={365} height={485} fetchPriority="high" className="h-14 w-auto shrink-0 object-contain" />
      ) : <BrandMark />}
      <span className="font-display text-[1.75rem] font-extrabold tracking-[-0.055em] text-foreground">
        Pokupi
      </span>
    </Link>
  );
}
