import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "accent" | "support" | "warning" | "danger";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-surface-alt text-text",
  accent: "bg-accent/15 text-accent-deep",
  support: "bg-support/15 text-support",
  warning: "bg-accent2/15 text-accent2-deep",
  danger: "bg-accent2 text-on-accent2",
};

export function Badge({
  tone = "neutral",
  children,
  wrap = false,
}: {
  tone?: Tone;
  children: ReactNode;
  /** Por defecto el texto no se parte; usar `wrap` cuando es largo y tiene que poder partirse. */
  wrap?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium",
        !wrap && "whitespace-nowrap",
        toneClasses[tone],
      )}
    >
      {children}
    </span>
  );
}
