import { formatStampDate } from "@/lib/dates"

/** An Owed document the Firm marked received, read as the violet date
 *  stamp of the BIR receiving window. The only place the stamp appears. */
export function ReceivedStamp({ at }: { at: string }) {
  return (
    <span className="inline-block h-6 shrink-0 rounded-[2px] border-[1.5px] border-received px-1.5 text-[0.6875rem] leading-[1.3rem] font-bold tracking-[0.06em] whitespace-nowrap text-received uppercase [font-stretch:85%]">
      Received · <time dateTime={at}>{formatStampDate(at)}</time>
    </span>
  )
}
