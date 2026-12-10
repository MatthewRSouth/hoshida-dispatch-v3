import { Photo } from '@/components/ui/Photo'
import { Pill } from '@/components/ui/Pill'

interface ClientCardProps {
  badge: string
  name: string
  description: string
  photo: string
}

/** The current partner school (導入園). */
export function ClientCard({ badge, name, description, photo }: ClientCardProps) {
  return (
    <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-3.5 rounded-[32px] border-[3px] border-ink bg-white p-3.5">
      <Photo tone="blue" aspect="16/10" radius="22" caption={photo} />
      <div className="px-2.5 pb-2.5">
        <Pill tone="blue">{badge}</Pill>
        <p className="mt-2 mb-1 text-[24px] font-bold">{name}</p>
        <p className="text-[16px]">{description}</p>
      </div>
    </div>
  )
}
