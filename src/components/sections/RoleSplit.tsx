interface RoleCard {
  title: string
  items: readonly string[]
}

interface RoleSplitProps {
  teacher: RoleCard
  school: RoleCard
  className?: string
}

/** Who does what: our teacher (sky card) and the school's staff (butter card). */
export function RoleSplit({ teacher, school, className }: RoleSplitProps) {
  const cards = [
    { ...teacher, bg: 'bg-sky' },
    { ...school, bg: 'bg-butter' },
  ] as const

  return (
    <div
      className={`grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))] ${className ?? ''}`}
    >
      {cards.map((card) => (
        <div key={card.title} className={`rounded-card p-6 ${card.bg}`}>
          <h3 className="mb-3 text-[19px] font-bold">{card.title}</h3>
          <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-[15px]">
            {card.items.map((item, i) => (
              <li key={`${i}-${item}`}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
