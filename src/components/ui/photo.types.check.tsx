import { Photo } from './Photo'

/**
 * AC8: compile-time check only (never rendered). A photo with `src` must
 * carry `alt` and `sizes`; if the union allowed otherwise, the directive
 * below would be an unused `@ts-expect-error` and typecheck would fail.
 */
export function PhotoTypeCheck() {
  return (
    <>
      <Photo caption="placeholder" />
      <Photo src="/images/x.jpg" alt="x" sizes="100vw" />
      {/* @ts-expect-error AC8: src without alt and sizes must not typecheck */}
      <Photo src="/images/x.jpg" caption="x" />
    </>
  )
}
