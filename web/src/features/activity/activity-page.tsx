import { useQuery } from "@tanstack/react-query"

import { api } from "@/api/client"
import type { ActivityLog } from "@/api/generated/ActivityLog"
import { PageHeader } from "@/components/page-header"
import { QueryError } from "@/components/query-error"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDateTime } from "@/lib/dates"

/** J2: every approval, edit, send, reply and deletion lately. */
export function ActivityPage() {
  const log = useQuery({
    queryKey: ["activity"],
    queryFn: () => api<ActivityLog>("GET", "/api/activity"),
  })
  return (
    <>
      <PageHeader
        title="Activity"
        description={`What happened to your records in the last ${log.data?.days ?? 90} days, newest first.`}
      />
      {log.isPending ? <Skeleton className="h-96" /> : null}
      {log.isError ? <QueryError error={log.error} /> : null}
      {log.data ? (
        <Card className="py-0">
          <CardContent className="px-0">
            <Table className="hidden md:table">
              <TableHeader className="bg-muted/60">
                <TableRow>
                  <TableHead className="pl-4">When</TableHead>
                  <TableHead>Who</TableHead>
                  <TableHead>What</TableHead>
                  <TableHead className="pr-4">Client</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {log.data.entries.map((entry, index) => (
                  // Entries have no ID of their own; the list never reorders.
                  <TableRow key={`${entry.at}-${index}`}>
                    <TableCell className="w-48 pl-4 text-muted-foreground">
                      {formatDateTime(entry.at)}
                    </TableCell>
                    <TableCell>{entry.who}</TableCell>
                    <TableCell className="whitespace-normal">{entry.what}</TableCell>
                    <TableCell className="pr-4 whitespace-normal">{entry.client ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {/* On a phone, one entry per block, so nothing is cut off. */}
            <ul className="flex flex-col divide-y px-4 md:hidden">
              {log.data.entries.map((entry, index) => (
                <li key={`${entry.at}-${index}`} className="flex flex-col gap-0.5 py-3 text-sm">
                  <span className="font-medium">
                    {entry.what}
                    {entry.client ? (
                      <span className="font-normal text-muted-foreground"> · {entry.client}</span>
                    ) : null}
                  </span>
                  <span className="text-muted-foreground">
                    {formatDateTime(entry.at)} · {entry.who}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </>
  )
}
