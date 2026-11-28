import { cn } from "@/lib/utils"

type LogoProps = {
  className?: string
  /** `rail` is for the green rail and header: a paper box with green ink. */
  variant?: "default" | "rail"
}

/** Kompleto's name beside a ticked box, like a box ticked on a BIR form. */
export function Logo({ className, variant = "default" }: LogoProps) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-base font-bold tracking-tight [font-stretch:92%]",
        className
      )}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-6">
        <rect
          width="32"
          height="32"
          rx="5"
          className={variant === "rail" ? "fill-sidebar-foreground" : "fill-primary"}
        />
        <path
          d="M9 16.5l4.5 4.5L23 11.5"
          fill="none"
          strokeWidth="3.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
          className={variant === "rail" ? "stroke-sidebar" : "stroke-primary-foreground"}
        />
      </svg>
      Kompleto
    </span>
  )
}
