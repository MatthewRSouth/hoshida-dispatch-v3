/** Shape of `curriculum.news[]` in messages (read with `t.raw`). */
export interface NewsRow {
  k: string
  v: string
}

interface NewsletterSampleProps {
  /** The aside's accessible name. */
  label: string
  sample: string
  title: string
  rows: readonly NewsRow[]
}

/** A tilted sample of the monthly 「今月の英語」 newsletter. */
export function NewsletterSample({ label, sample, title, rows }: NewsletterSampleProps) {
  return (
    <aside
      aria-label={label}
      className="min-w-0 flex-[1_1_340px] rotate-1 rounded-card border-[3px] border-ink bg-white p-[26px] shadow-pop-lg"
    >
      <p className="text-[13px] font-bold text-rose">{sample}</p>
      <p className="mt-0.5 mb-3.5 text-[24px] font-bold">{title}</p>
      <dl className="flex flex-col gap-2.5 text-[15px]">
        {rows.map((row, i) => (
          <div key={`${i}-${row.k}`} className="rounded-[14px] bg-cream px-3.5 py-2.5">
            <dt className="text-[13px] font-bold text-ink-soft">{row.k}</dt>
            <dd className="mt-0.5 font-bold">{row.v}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}
