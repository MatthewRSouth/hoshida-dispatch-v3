import { Link } from '@/i18n/navigation'
import { InfoList, type InfoRow } from './InfoList'
import { MoreLinkArrow, moreLinkClass } from './more-link'

interface ContractListProps {
  title: string
  rows: readonly InfoRow[]
  faqLabel: string
  faqHref: string
}

/** "Contract basics": term, contract type, holidays, closures, cancellation, then a link to the FAQ. */
export function ContractList({ title, rows, faqLabel, faqHref }: ContractListProps) {
  return (
    <>
      <h3 className="mt-14 mb-4 text-center text-[24px] font-bold">{title}</h3>
      <InfoList rows={rows} className="mx-auto max-w-[900px]" />
      <p className="mt-4 text-center text-[15px]">
        <Link href={faqHref} className={`${moreLinkClass} underline`}>
          {faqLabel}
          <MoreLinkArrow />
        </Link>
      </p>
    </>
  )
}
