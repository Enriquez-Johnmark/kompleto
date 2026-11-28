import { CheckCheckIcon, ClockAlertIcon, FileUpIcon, InboxIcon, UserPlusIcon } from "lucide-react"
import { Link } from "react-router"

import type { CalendarEntry } from "@/api/generated/CalendarEntry"
import type { Dashboard } from "@/api/generated/Dashboard"
import type { DashboardClient } from "@/api/generated/DashboardClient"
import { PageHeader } from "@/components/page-header"
import { QueryError } from "@/components/query-error"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useCalendar } from "@/features/calendar/queries"
import { ClientFlags } from "@/features/dashboard/client-flags"
import { CutOffStrip } from "@/features/dashboard/cut-off-strip"
import { useDashboard } from "@/features/dashboard/queries"
import { formatDate, formatDay } from "@/lib/dates"
import { messageStatusLabel } from "@/lib/message-status"

/** H1: every Client with what's still missing, nearest cut-off first. */
export function DashboardPage() {
  const dashboard = useDashboard()
  // Started together with the dashboard, not after it.
  const calendar = useCalendar()
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="What each client still owes, nearest cut-off first."
      />
      {dashboard.isPending ? <DashboardSkeleton /> : null}
      {dashboard.isError ? <QueryError error={dashboard.error} /> : null}
      {dashboard.data ? (
        <DashboardContent dashboard={dashboard.data} calendar={calendar.data} />
      ) : null}
    </>
  )
}

type DashboardContentProps = { dashboard: Dashboard; calendar?: CalendarEntry[] }

function DashboardContent({ dashboard, calendar }: DashboardContentProps) {
  const { clients, held } = dashboard
  if (clients.length === 0) return <NoClients />
  const draftsWaiting = clients.reduce((total, client) => total + client.drafts_waiting, 0)
  return (
    <>
      {held > 0 ? (
        <Alert variant="warning">
          <ClockAlertIcon />
          <AlertTitle>
            {held === 1
              ? "1 approved reminder hasn't gone out yet"
              : `${held} approved reminders haven't gone out yet`}
          </AlertTitle>
          <AlertDescription>
            Kompleto sends at most 90 reminders a day. The rest go out as the allowance frees up,
            nearest cut-off first.
          </AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl bg-card px-4 py-3 shadow-xs ring-1 ring-border">
        <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Count label="Clients" value={clients.length} />
          <Count
            label="Still owe documents"
            value={clients.filter((c) => c.missing.length > 0).length}
          />
          <Count label="Drafts to approve" value={draftsWaiting} />
          <Count label="Replied" value={clients.filter((c) => c.replied).length} />
        </dl>
        {draftsWaiting > 0 ? (
          <Button render={<Link to="/drafts" />} nativeButton={false}>
            <InboxIcon data-icon="inline-start" />
            Review {draftsWaiting} {draftsWaiting === 1 ? "draft" : "drafts"}
          </Button>
        ) : null}
      </div>
      {calendar ? <CutOffStrip clients={clients} calendar={calendar} /> : null}
      <Card className="hidden py-0 md:flex">
        <Table>
          <TableHeader className="bg-muted/60">
            <TableRow>
              <TableHead className="pl-4">Client</TableHead>
              <TableHead>Next cut-off</TableHead>
              <TableHead>Still missing</TableHead>
              <TableHead className="pr-4">Last message</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id} className="[&>td]:py-2.5 [&>td]:align-top">
                <TableCell className="w-[22%] pl-4 whitespace-normal">
                  <div className="flex flex-col gap-1">
                    <ClientLink client={client} />
                    <ClientFlags client={client} />
                  </div>
                </TableCell>
                <TableCell className="w-36">
                  <CutOff client={client} />
                </TableCell>
                <TableCell className="whitespace-normal">
                  <Missing client={client} />
                </TableCell>
                <TableCell className="w-52 pr-4 whitespace-normal">
                  <LastMessage client={client} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <ul className="flex flex-col gap-2 md:hidden">
        {clients.map((client) => (
          <li key={client.id}>
            <Card size="sm">
              <CardContent className="flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-1">
                    <ClientLink client={client} />
                    <ClientFlags client={client} />
                  </div>
                  <CutOff client={client} />
                </div>
                <Missing client={client} />
                <LastMessage client={client} />
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    // The count reads first; the term stays first in the markup, as a list needs.
    <div className="flex flex-row-reverse items-baseline justify-end gap-1.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold [font-stretch:92%]">{value}</dd>
    </div>
  )
}

function ClientLink({ client }: { client: DashboardClient }) {
  return (
    <Link to={`/clients/${client.id}`} className="font-semibold hover:underline">
      {client.business_name}
    </Link>
  )
}

function CutOff({ client }: { client: DashboardClient }) {
  if (!client.cut_off) return <span className="text-muted-foreground">Nothing due</span>
  return (
    <div className="flex shrink-0 flex-col">
      <span className="font-medium whitespace-nowrap">{formatDate(client.cut_off)}</span>
      <span className="text-xs text-muted-foreground">{client.period}</span>
    </div>
  )
}

function Missing({ client }: { client: DashboardClient }) {
  if (!client.cut_off) return null
  if (client.missing.length === 0) {
    return (
      <span className="flex items-center gap-1.5 font-medium text-received">
        <CheckCheckIcon className="size-4" aria-hidden="true" />
        Everything received
      </span>
    )
  }
  return (
    <ul className="flex flex-wrap gap-1">
      {client.missing.map((document) => (
        <li key={document} className="rounded-sm bg-muted px-1.5 py-0.5 text-xs leading-snug">
          {document}
        </li>
      ))}
    </ul>
  )
}

function LastMessage({ client }: { client: DashboardClient }) {
  const last = client.last_message
  return (
    <div className="flex flex-col gap-0.5">
      {last ? (
        <span className="flex flex-col">
          {messageStatusLabel(last.status)}
          <span className="text-xs text-muted-foreground">{formatDay(last.at)}</span>
        </span>
      ) : (
        <span className="text-muted-foreground">No messages yet</span>
      )}
      {client.drafts_waiting > 0 ? (
        <Link to="/drafts" className="text-xs font-medium text-primary hover:underline">
          {client.drafts_waiting} {client.drafts_waiting === 1 ? "draft" : "drafts"} waiting
        </Link>
      ) : null}
    </div>
  )
}

function NoClients() {
  return (
    <Empty className="border bg-card">
      <EmptyHeader>
        <EmptyTitle>No clients yet</EmptyTitle>
        <EmptyDescription>
          Add your clients and the BIR forms each one files. Kompleto works out what they owe and
          when.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center">
        <Button render={<Link to="/clients/new" />} nativeButton={false}>
          <UserPlusIcon data-icon="inline-start" />
          Add a client
        </Button>
        <Button variant="outline" render={<Link to="/import" />} nativeButton={false}>
          <FileUpIcon data-icon="inline-start" />
          Import a spreadsheet
        </Button>
      </EmptyContent>
    </Empty>
  )
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-14" />
      <Skeleton className="h-96" />
    </div>
  )
}
