# teachers-page verify

Branch feat/teachers-page @ e60b183 (existing build, `ENABLE_KITCHEN_SINK=1 NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run start`, Chrome via executablePath). Overall: **PASS** (no defects; notes below).

Independent ad-hoc Playwright scripts, not the e2e suite (not re-run; 159/159 per implementor). Screenshots (gitignored): `docs/plans/artifacts/teachers-page/verify/` (`app-` and `design-` at 1440 and 375, ja and en; `focus-*`; `home-*`; `ks-*`).

| AC | Result | Evidence |
|---|---|---|
| AC1 | PASS | `/teachers` 200 `lang=ja`; `/en/teachers` 200 `lang=en`; `/ja/teachers` 307 -> `/teachers`; `/teachers/` 308 -> `/teachers`; `/en/teachers/` 308 -> `/en/teachers`. Header `aria-current="page"` on 講師と安心 (`/teachers`) and Teachers & safety (`/en/teachers`). Header switcher links 日本語 `/teachers`, EN `/en/teachers`. Home's `#main` link to `/teachers` -> 200. |
| AC2 | PASS | `#main > section` x6 in order: hero, who, meet, hire, safety, voices (band inside voices). Each has `aria-labelledby` pointing to an existing h1/h2 (hero -> h1). |
| AC3 | PASS | One h1; h2s: who, meet, hire, safety, voices, band; h3s: 3 teachers, 5 hire, 6 safety; no skipped level. ja and en. |
| AC4 | PASS | All 75 message strings under `teachers.*` found verbatim in `#main` text (whitespace-normalised) in ja and en at 375 and 1440, brackets included. No `teachers.xxx` fallback text. Breadcrumb `aria-label` = `crumbLabel`. `MISSING_MESSAGE` in `next start` log: 0 (after visiting both pages and Home). |
| AC5 | PASS | 2 `figure`, 2 `blockquote`; blockquote text = `voices[i].q`; `figcaption` is the first element child, contains an `aria-hidden` avatar and a span = `voices[i].r`. `getByRole('figure', {name: r, exact: true})` count 1 for both, ja and en. No 念法/Nenpo/Ninpo in `#main`. |
| AC6 | PASS | `eyebrow` "TEACHERS & SAFETY" and "VOICES" render with `lang="en"` (colours green rgb(30,122,82) and brown rgb(122,51,0)); `metaDescription` present in both locales. |
| AC7 | PASS | Only two links in `#main`: breadcrumb (`/`, `/en`) and trial button (`/contact?type=trial`, `/en/contact?type=trial`, text `ctaTrial`). 0 `.dc.html` links. |
| AC8 | PASS | Computed styles at 1440 (ja and en) match the Style spec: hero mint rgb(221,246,234), radii 64, h1 50/67.5; trial tiles 2px border rgb(241,228,191) r20; teacher cards butter/pink/sky r30 pad 14/14/24; hire white r64 pad 84, dots 46px sun/peach/sky/mint/lilac; safety mint, cards white r26, tick stroke green 3px 26px; voices sun r64, figures r34 pad 28, blockquote 18/33.3, avatars 92x92; band pad 32, h2 30px, shadow `0 8px 0` ink, r40, coral. Line heights as listed (nav/eyebrow 24.5, lead 31.5, h2 66.5/59.5/53.2, who p 29.75, dt 22.75, dd 24, h3 38.5/33.25, card lines 26.25). Heading wrapper widths 760/760/760/820. Lead colours: hire ink-soft rgb(74,78,114), safety and voices ink. |
| AC9 | PASS with notes | Section heights and widths identical to the design render at 1440 and 375, ja and en (e.g. ja 1440: 526/488/821/847/765/824; ja 375: 705/960/1962/1051/1687/1450). h1 offset 162/107 (ja), 177/107 (en) match. Hero text and photo positions, teacher card x/size, band shadow/padding/radius match. Visual inspection of 1440 ja and 375 en full pages: same order, colours, radii, borders, stacking. See notes 1-3. |
| AC10 | PASS | `scrollWidth == viewport` at 375, 768, 1024, 1440 (both locales). 375: hero text above photo, who paragraphs, tiles, teacher cards, safety cards, voices all one column (x = 20), hire rows full width 335. 1440: hero side by side (h1 x=140, photo x=784), who 2 cols (x 180/740), tiles 4, teacher cards 3 (140/533/927), safety 3, voices 2 (140/732). Also 768: 3 tiles, 2 cols cards; 1024: 4 tiles, 3 teacher cards. |
| AC11 | PASS | axe: 0 violations, no excludes, on `/teachers` and `/en/teachers` at 375 and 1440. |
| AC12 | PASS | ja title `講師と安心｜Hoshida Dispatch`, en `Teachers & safety \| Hoshida Dispatch`; descriptions as in messages; canonicals `http://localhost:3000/teachers` and `http://localhost:3000/en/teachers`; hreflang ja -> `/teachers`, en -> `/en/teachers`, x-default -> `/teachers` on both. |
| AC13 | PASS | Tab order after header: breadcrumb home link, trial button (then footer). All stops have `3px solid rgb(31,107,209)` outline. Enter on trial button -> `/contact?type=trial` and `/en/contact?type=trial`. 6 tick SVGs, `›`, 5 number dots and voice avatars are `aria-hidden`. (`focus-ja-trial.png`, `focus-en-crumb.png` etc.) |
| AC14 | PASS | Breadcrumb link 44px tall, trial button 57.8px, at 375 and 1440, ja and en. Breadcrumb `nav` 24.5px tall on both teachers locales and on both kitchen-sink locales at 375 and 1440. h1 offset matches design (AC9). |
| AC15 | PASS (regression sweep) | Static diff of Home files, `design/`, `data/` vs `redesign` is empty; `SectionHeading`/`PageHero` diffs only add optional props with today's defaults (`leading-[1.4]`, `text-ink-soft`, `max-w-[760px]`). Home section heights unchanged vs the Home verify report: ja 1440 `917/489/763/657/576/333`, ja 375 features 2215 and proof 1042, same numbers as home-page.verify; SectionHeading h2 38px/53.2px, 760-wide, lead ink-soft; axe 0 violations on `/` and `/en` at 375 and 1440. `/kitchen-sink` and `/en/kitchen-sink` render (200) at 375 and 1440, one h1, nav 24.5px, breadcrumb link 44px, no horizontal scroll, axe 0. Lint/typecheck/test/build/e2e not re-run (per instructions). |

## Notes (not failing)
1. The design render harness (the foundation template expander, `/tmp/verify/shots-t.cjs`, reused here) drops `{{t.teacherPhoto}}` inside the teachers loop, so the design screenshots show teacher photos without captions. The design file (`Teachers.dc.html` line 81) does have the caption, and the app shows it, so this is a harness artifact, not an app defect. The harness also loads the app's CSS and fonts, so heights equal to the design are partly by construction; they confirm structure and spacing, not font wrapping.
2. App breadcrumb link is underlined (existing PageHero behaviour), as the implementor noted. Placeholder stripe phase differs by a few px.
3. Full-page screenshots at 375 show the fixed mobile CTA bar mid-page (screenshot artefact of the fixed element).
4. Home pixel diff against the earlier Home verify screenshots is non-empty only inside the hero's top region (animated floaty stickers, captured at different animation phases); section heights are identical. I did not re-diff with reduced motion.
5. Pre-existing: `/favicon.ico` 404 on first load (no favicon in repo), as already noted in the Home report.

## Console / network / server
- No CSP messages and no console errors or warnings on `/teachers`, `/en/teachers`, Home, kitchen sink. Only the favicon 404 above.
- No failed requests. Server log: 0 `MISSING_MESSAGE`, no errors.
- Server I started was stopped; nothing listening on port 3000.
