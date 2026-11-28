import type { CalendarEntry } from "@/api/generated/CalendarEntry"
import type { DashboardClient } from "@/api/generated/DashboardClient"
import { formatShortDate } from "@/lib/dates"
import { cn } from "@/lib/utils"

const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

// Written out in full, so Tailwind finds each class.
const columns: Record<number, string> = {
  28: "grid-cols-[repeat(28,minmax(0,1fr))]",
  29: "grid-cols-[repeat(29,minmax(0,1fr))]",
  30: "grid-cols-[repeat(30,minmax(0,1fr))]",
  31: "grid-cols-[repeat(31,minmax(0,1fr))]",
}

type Day = {
  iso: string
  day: number
  isWeekend: boolean
  /** Clients whose Cut-off is this day. */
  clients: string[]
  /** BIR forms due this day. */
  forms: string[]
}

type CutOffStripProps = { clients: DashboardClient[]; calendar: CalendarEntry[] }

/** The month of the nearest Cut-off as a slim strip of its days: Clients'
 *  Cut-offs in amber, BIR due dates as green ticks. Every date comes from
 *  the API; the strip only lays them out by day. */
export function CutOffStrip({ clients, calendar }: CutOffStripProps) {
  const cutOffs = clients.flatMap((client) =>
    client.cut_off ? [{ date: client.cut_off, client: client.business_name }] : []
  )
  const anchor =
    [...cutOffs.map((c) => c.date)].sort()[0] ?? [...calendar.map((e) => e.due)].sort()[0]
  if (!anchor) return null

  const [year, month] = anchor.split("-").map(Number)
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const days: Day[] = Array.from({ length }, (_, index) => {
    const iso = `${anchor.slice(0, 8)}${String(index + 1).padStart(2, "0")}`
    const weekday = new Date(Date.UTC(year, month - 1, index + 1)).getUTCDay()
    return {
      iso,
      day: index + 1,
      isWeekend: weekday === 0 || weekday === 6,
      clients: cutOffs.filter((c) => c.date === iso).map((c) => c.client),
      forms: [...new Set(calendar.filter((e) => e.due === iso).map((e) => e.form))],
    }
  })
  const marked = days.filter((day) => day.clients.length > 0 || day.forms.length > 0)
  const title = monthFormat.format(new Date(Date.UTC(year, month - 1, 1)))

  return (
    <section
      aria-labelledby="cut-off-strip-title"
      className="flex flex-col gap-2.5 rounded-xl bg-card px-4 py-3 shadow-xs ring-1 ring-border"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="cut-off-strip-title" className="text-sm font-semibold">
          Cut-offs and BIR due dates, {title}
        </h2>
        <div aria-hidden="true" className="flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[2px] bg-warning" />
            Cut-off
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-[3px] bg-primary" />
            BIR due date
          </span>
        </div>
      </div>
      {/* The strip is a picture of the list below it, which screen readers get. */}
      <ol aria-hidden="true" className={cn("grid gap-px", columns[length])}>
        {days.map((day) => (
          <li
            key={day.iso}
            className={cn(
              "flex h-9 flex-col items-center justify-between rounded-[2px] py-1 text-[0.625rem] leading-none text-muted-foreground",
              day.isWeekend && "bg-muted",
              day.forms.length > 0 && "font-bold text-primary",
              day.clients.length > 0 && "bg-warning/35 font-bold text-warning-foreground"
            )}
          >
            {/* On a phone only the marked days are numbered. */}
            <span
              className={cn(
                "hidden sm:block",
                (day.clients.length > 0 || day.forms.length > 0) && "block"
              )}
            >
              {day.day}
            </span>
            {day.forms.length > 0 ? <span className="mt-auto h-2.5 w-[3px] bg-primary" /> : null}
          </li>
        ))}
      </ol>
      <ul className="flex flex-col gap-x-5 gap-y-1 text-xs sm:flex-row sm:flex-wrap">
        {marked.map((day) => (
          <li key={day.iso} className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="font-semibold">{formatShortDate(day.iso)}</span>
            {day.clients.length > 0 ? (
              <span className="font-medium text-warning-foreground">
                Cut-off for{" "}
                {day.clients.length === 1 ? day.clients[0] : `${day.clients.length} clients`}
              </span>
            ) : null}
            {day.forms.length > 0 ? (
              <span className="text-muted-foreground">{day.forms.join(", ")} due</span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
