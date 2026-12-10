import { Photo, type PhotoTone } from '@/components/ui/Photo'
import { SectionHeading } from '@/components/ui/SectionHeading'

export const TEACHER_CARDS_TITLE_ID = 'teachers-meet-title'

/** Shape of `teachers.teachers[]` in messages (read with `t.raw`). */
export interface TeacherItem {
  name: string
  from: string
  jp: string
  exp: string
  qual: string
  msg: string
}

interface TeacherCardsProps {
  title: string
  photo: string
  items: readonly TeacherItem[]
}

// Per-card colours: complete static class strings, indexed `i % 3`.
const cardBgs = ['bg-butter', 'bg-pink', 'bg-sky'] as const
const photoTones: readonly PhotoTone[] = ['yellow', 'pink', 'blue']

/** "Meet the teachers": one coloured card per teacher. */
export function TeacherCards({ title, photo, items }: TeacherCardsProps) {
  return (
    <section aria-labelledby={TEACHER_CARDS_TITLE_ID} className="pt-10 pb-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <SectionHeading id={TEACHER_CARDS_TITLE_ID} title={title} size="sm" leading="body" className="mb-6" />
        <ul className="m-0 grid list-none gap-5 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))]">
          {items.map((item, i) => (
            <li key={`${i}-${item.name}`} className="flex">
              <article className={`flex w-full flex-col gap-3 rounded-[30px] px-3.5 pt-3.5 pb-6 ${cardBgs[i % 3]}`}>
                <Photo aspect="1/1" radius="22" tone={photoTones[i % 3]} caption={photo} />
                <div className="flex flex-col gap-1 px-2.5 text-[15px]">
                  <h3 className="text-[22px] font-bold">{item.name}</h3>
                  <ul className="m-0 flex list-none flex-col gap-1 p-0">
                    <li>{item.from}</li>
                    <li>{item.jp}</li>
                    <li>{item.exp}</li>
                    <li>{item.qual}</li>
                  </ul>
                  <p className="mt-2 rounded-[16px_16px_16px_4px] bg-white px-3.5 py-3 font-bold">{item.msg}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
