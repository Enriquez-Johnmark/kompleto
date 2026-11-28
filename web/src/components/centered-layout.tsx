import type { ReactNode } from "react"
import { Link } from "react-router"

import { Logo } from "@/components/logo"

/** A centred column under the green header: the login and "account
 *  closed" pages. */
export function CenteredLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex h-12 items-center bg-sidebar px-4 text-sidebar-foreground">
        <Logo variant="rail" />
      </header>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10">
        <div className="w-full max-w-sm">{children}</div>
        <nav aria-label="Documents" className="flex gap-4 text-sm text-muted-foreground">
          <Link to="/help" className="hover:text-foreground">
            Help
          </Link>
          <Link to="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link to="/terms" className="hover:text-foreground">
            Terms
          </Link>
        </nav>
      </div>
    </div>
  )
}
