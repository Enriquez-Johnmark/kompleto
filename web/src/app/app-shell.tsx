import { useMutation } from "@tanstack/react-query"
import {
  CalendarDaysIcon,
  CircleHelpIcon,
  FileCheckIcon,
  HistoryIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  SettingsIcon,
  UploadIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"
import { Navigate, NavLink, Outlet, useLocation } from "react-router"

import { api, ApiError } from "@/api/client"
import { useMe } from "@/app/queries"
import { Logo } from "@/components/logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"

type NavItem = { to: string; label: string; icon: LucideIcon }

const navigation: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboardIcon },
  { to: "/drafts", label: "Drafts", icon: InboxIcon },
  { to: "/clients", label: "Clients", icon: UsersIcon },
  { to: "/tracker", label: "2307 tracker", icon: FileCheckIcon },
  { to: "/import", label: "Import", icon: UploadIcon },
  { to: "/calendar", label: "BIR calendar", icon: CalendarDaysIcon },
  { to: "/activity", label: "Activity", icon: HistoryIcon },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
  { to: "/help", label: "Help", icon: CircleHelpIcon },
]

/** The logged-in frame: navigation beside (or, on a phone, above) the page. */
export function AppShell() {
  const me = useMe()
  const { pathname } = useLocation()
  // Only an ended session means logging in again; anything else (a deploy, a
  // dropped connection) is retried while the bookkeeper stays where they are.
  // A visitor to the home address sees what Kompleto is first.
  if (me.error instanceof ApiError && me.error.isNotLoggedIn)
    return <Navigate to={pathname === "/" ? "/welcome" : "/login"} replace />
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="px-4 pt-4 pb-3">
          <Logo variant="rail" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigation.map((item) => (
                  <NavMenuItem key={item.to} item={item} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <FirmMenu firmName={me.data?.firm_name} email={me.data?.email} />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-12 items-center gap-2 bg-sidebar px-3 text-sidebar-foreground md:hidden">
          <SidebarTrigger />
          <Logo variant="rail" />
        </header>
        <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-5 pb-10 md:px-8 md:pt-7">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

function NavMenuItem({ item }: { item: NavItem }) {
  const { pathname } = useLocation()
  const isActive = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)
  const Icon = item.icon
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={isActive} render={<NavLink to={item.to} />}>
        <Icon />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function FirmMenu({ firmName, email }: { firmName?: string; email?: string }) {
  const logOut = useMutation({
    mutationFn: () => api("POST", "/api/logout"),
    onSettled: () => location.assign("/login"),
  })
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className="flex flex-col gap-0.5 border-t border-sidebar-border px-2 pt-3 pb-1.5 text-sm">
          {firmName ? (
            <span className="truncate font-semibold">{firmName}</span>
          ) : (
            <Skeleton className="h-4 w-32 bg-sidebar-accent" />
          )}
          {email ? <span className="truncate text-xs text-sidebar-muted">{email}</span> : null}
        </div>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton onClick={() => logOut.mutate()} disabled={logOut.isPending}>
          <LogOutIcon />
          <span>Log out</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
