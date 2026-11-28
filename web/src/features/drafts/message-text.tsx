/** A message's text exactly as it will be sent, line breaks kept: the
 *  subject, then the body at a readable measure. */
export function MessageText({ subject, body }: { subject: string; body: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="font-semibold">{subject}</p>
      <p className="max-w-[72ch] text-sm leading-normal break-words whitespace-pre-wrap">{body}</p>
    </div>
  )
}
