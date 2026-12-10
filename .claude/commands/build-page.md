---
description: Build one page of the site from its design file and messages namespace
argument-hint: <route> e.g. /teachers
---

Build the page for route `$ARGUMENTS`.

1. Read `CLAUDE.md`, `docs/DESIGN.md` and `design/README.md`.
2. Find the route in the table in `docs/PLAN.md` → Phase 4 to get its design file and messages namespace.
3. Read the whole design file. List its sections in order before writing code.
4. Build the page in `src/app/[locale]/…/page.tsx` as a Server Component. Reuse primitives from `src/components/ui`; put each new section in `src/components/sections/` (client components only where there is interaction).
5. All copy comes from the namespace in `messages/ja.json` / `en.json`. Use `t.raw()` for arrays. Keep `[bracketed]` placeholders exactly as they are. If a key is missing, add it to both files.
6. Add `generateMetadata` (metaTitle, description, hreflang alternates for ja/en).
7. Run `npm run lint`, `npm run typecheck` and `npm run build`. Fix anything that fails (get the full error output first).
8. Report: sections built, anything in the design you could not match and why, and anything to check by eye at 375px and 1440px in both languages.
