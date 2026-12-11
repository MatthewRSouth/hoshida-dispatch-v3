/** Shape of `how.day[]` in messages (read with `t.raw`). */
export interface TimetableRow {
  time: string
  what: string
  note: string
}

interface TimetableProps {
  rows: readonly TimetableRow[]
  className?: string
}

// Row colours: complete static class strings, indexed `i % 6` (ages 0–1 and 2 share pink).
const rowBgs = ['bg-pink', 'bg-pink', 'bg-butter', 'bg-mint', 'bg-sky', 'bg-mist'] as const

/** Sample morning timetable: time, class and what happens. */
export function Timetable({ rows, className }: TimetableProps) {
  return (
    <ol
      className={`m-0 flex list-none flex-col gap-2.5 rounded-[32px] border-[3px] border-ink bg-white p-6 ${className ?? ''}`}
    >
      {rows.map((row, i) => (
        <li key={`${i}-${row.time}`} className={`flex items-center gap-3.5 rounded-[18px] px-4 py-3 ${rowBgs[i % 6]}`}>
          <span className="min-w-14 text-[18px] font-bold">{row.time}</span>
          <span className="flex flex-col leading-[1.4]">
            <span className="text-[16px] font-bold">{row.what}</span>
            <span className="text-[14px]">{row.note}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
