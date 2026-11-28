import { useQuery } from "@tanstack/react-query"

import { api } from "@/api/client"
import type { CalendarEntry } from "@/api/generated/CalendarEntry"

export const calendarKeys = {
  all: () => ["calendar"] as const,
}

/** Every BIR form's due date in the next 12 months (B3). */
export function useCalendar() {
  return useQuery({
    queryKey: calendarKeys.all(),
    queryFn: () => api<CalendarEntry[]>("GET", "/api/calendar"),
    staleTime: 60 * 60 * 1000,
  })
}
