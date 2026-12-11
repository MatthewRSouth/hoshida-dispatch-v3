/** Shape of `contact.policy[]` in messages (read with `t.raw`). */
export interface PolicyItem {
  k: string
  v: string
}

interface PrivacyPolicyProps {
  id: string
  title: string
  titleId: string
  lead: string
  items: readonly PolicyItem[]
}

/** 個人情報の取り扱い: the target of the form's agree link. */
export function PrivacyPolicy({ id, title, titleId, lead, items }: PrivacyPolicyProps) {
  return (
    <section id={id} aria-labelledby={titleId} className="scroll-mt-20 rounded-t-section bg-white pt-[72px] pb-[88px]">
      <div className="mx-auto max-w-[900px] px-5">
        <h2 id={titleId} className="mb-2 text-[clamp(24px,2.8vw,34px)] leading-[1.75] font-bold">
          {title}
        </h2>
        <p className="mb-5 text-[16px] text-ink-soft">{lead}</p>
        <dl className="flex flex-col gap-2.5">
          {items.map((item) => (
            <div key={item.k} className="rounded-[18px] bg-cream px-[18px] py-3.5">
              <dt className="font-bold">{item.k}</dt>
              <dd className="mt-1">{item.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
