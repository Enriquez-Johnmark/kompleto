import { CheckIcon } from "lucide-react"

/** One client's documents for a month, as Kompleto shows them. Example
 *  data only. */
const items = [
  { document: "Sales invoices issued", uploaded: true },
  { document: "Purchase receipts", uploaded: true },
  { document: "Bank and GCash statements", uploaded: false },
  { document: "Payroll register, SSS, PhilHealth, Pag-IBIG", uploaded: false },
  { document: "2307 from Jollibee Foods", uploaded: false },
]

export function ChecklistSample() {
  return (
    <figure
      aria-label="Example: Dela Cruz Pharmacy's December 2026 documents, two uploaded and three not yet, cut-off Sunday 10 January 2027"
      className="min-w-0 overflow-hidden rounded-lg bg-card text-sm shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)] ring-1 ring-border"
    >
      <div className="flex items-baseline justify-between gap-3 bg-sidebar px-5 py-3 text-sidebar-foreground">
        <p className="font-semibold [font-stretch:92%]">Dela Cruz Pharmacy</p>
        <p className="text-xs text-sidebar-muted">December 2026 · 1601-C, 2550Q</p>
      </div>
      <ul className="grid divide-y px-5">
        {items.map((item) => (
          <li key={item.document} className="flex items-center gap-3 py-2.5">
            <span className="min-w-0 flex-1">{item.document}</span>
            <span
              className={
                item.uploaded
                  ? "inline-flex shrink-0 items-center gap-1 rounded-sm bg-success/10 px-1.5 py-0.5 text-xs font-semibold text-success"
                  : "shrink-0 rounded-sm bg-warning/20 px-1.5 py-0.5 text-xs font-semibold text-warning-foreground"
              }
            >
              {item.uploaded ? <CheckIcon className="size-3" aria-hidden="true" /> : null}
              {item.uploaded ? "Uploaded" : "Not yet"}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="border-t bg-muted/60 px-5 py-3 text-muted-foreground">
        Cut-off <b className="font-semibold text-warning-foreground">Sun 10 Jan 2027</b>
        <br />
        Next reminder <b className="font-semibold text-foreground">Thu 7 Jan</b>, waiting for your
        approval
      </figcaption>
    </figure>
  )
}
