import { cn } from "@/lib/utils";

/** A quiet architectural monogram, not an animated mascot. */
export function CiviqueWordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("inline-flex items-center gap-3 text-primary", className)} aria-label="CIVIQUE">
      <svg viewBox="0 0 48 48" className="h-10 w-10 shrink-0" fill="none" aria-hidden="true">
        <path d="M36 12a17 17 0 1 0 0 24M32 17a10 10 0 1 0 0 14" stroke="currentColor" strokeWidth="1.6" />
        <path d="M35 25h7M38.5 21.5v7" stroke="currentColor" strokeWidth="1.3" />
      </svg>
      {!compact && <span className="font-display text-3xl font-semibold leading-none">CIVIQUE</span>}
    </div>
  );
}