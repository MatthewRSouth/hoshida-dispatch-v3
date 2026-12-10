/**
 * Inline "more →" link: 44px tall for touch, with a negative vertical margin so the
 * surrounding layout keeps the design's text-height spacing (44px - 2 × 8px = 28px).
 */
export const moreLinkClass = '-my-2 inline-flex min-h-11 items-center self-start font-bold text-blue-deep'

export function MoreLinkArrow() {
  return <span aria-hidden="true" className="ml-1">→</span>
}
