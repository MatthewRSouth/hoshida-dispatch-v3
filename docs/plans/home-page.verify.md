# home-page verify

Branch feat/home-page @ 90308ed (existing build, `ENABLE_KITCHEN_SINK=1 npm run start`, Chrome via executablePath). Overall: **PASS** (no blocking defects; two minor notes).

Independent checks via ad-hoc Playwright scripts (not the e2e suite, which was not re-run). Screenshots (gitignored): `docs/plans/artifacts/home-page/verify/` (app-/design- at 1440 and 375, ja and en; app-768/1024; focus-ja/en; ks-375, ks-1440-en).

| AC | Result | Evidence |
|---|---|---|
| AC1 | PASS | `main > section` order: hero, about, features, proof, pages, band. Each has `aria-labelledby` to an existing h1/h2 except Proof (none, as specified). |
| AC2 | PASS | 1 h1; h2s in order (intro, features, pages, band); 4 feature h3s; no skipped level; ja and en. |
| AC3 | PASS | No `home.`/`footer.` fallback text on either locale. `MISSING_MESSAGE` count in server log: 0. Brackets visible verbatim in screenshots (facts, heroNote, features[2], clientDesc, bandLead). |
| AC4 | PASS | 1 `<blockquote>`, 1 `<figure>`; client name renders 念法幼稚園（大阪） / Nenpo Kindergarten (Osaka); voice badge inside the figure. |
| AC5 | PASS | All hrefs as specified, `/en`-prefixed on /en; trial x2, brochure, how-it-works, teachers, curriculum, faq; 0 `.dc.html` links. Accessible name of a page card (aria snapshot) = title + description only (caption excluded). |
| AC6 | PASS | Keys `how/teachers/teachers/curriculum` and `teachers/curriculum/how/faq` resolve to the right routes; new keys present in both locales (rendered metadata/ABOUT/region). |
| AC7 | PASS (spot) | h1 56px (30px at 375), highlight rotate -1.5deg and colour rgb(194,54,26) (`red`), hero bg rgb(255,226,122) (`sun`), band h2 32px (22px at 375). Rest covered by the implementor's suite. |
| AC8 | PASS with notes | Same sections, order, colours, borders, radii, shadows and stacking as the design at 1440 and 375, ja and en (see Design differences). |
| AC9 | PASS | scrollWidth == viewport at 375, 600, 601, 768, 1024, 1440. Bubble `display:none` at 375 and 600, visible at 601+. Feature cards x = 140/436/731/1027 at 1440 (4 cols) and all x=20 at 375 (1 col). Hero text above photo at 375. |
| AC10 | PASS | axe: 0 violations, no excludes, on / and /en at 375 and 1440. |
| AC11 | PASS | ja: title `Hoshida Dispatch｜幼稚園・保育園への英語講師派遣`, canonical `http://localhost:3000/`; en: canonical `http://localhost:3000/en`; alternates ja/en/x-default correct on both; description present. |
| AC12 | PASS | Tab order: skip link, header (logo, 4 nav, ja/en, header CTA), hero CTA x2, 4 feature links, voice link, 4 page cards, band dark, band secondary, footer. Every stop has a 3px solid outline. Enter on a page card -> `/teachers` and `/en/teachers`. |
| AC13 | PASS | Without reduced motion: 3 floaty elements animate (`floaty`); with `reducedMotion: reduce`: all `none`. |
| AC14 | PASS | No link in `#main` under 44px tall at 375 or 1440 (both locales); axe color-contrast clean. |
| AC15 | PASS (partial re-run) | Build existed and starts; e2e not re-run (passed 124/124 per implementor). Regression sweep on the other routes below. |

## Deviation checks (SectionHeading eyebrow / CtaBand lead)
`/kitchen-sink` and `/en/kitchen-sink` (200 with flag), `/teachers`, `/curriculum`, `/how-it-works`, `/faq`, `/contact`, `/en/faq` at 375: axe 0 violations, no horizontal scroll, no console warnings or errors. KS screenshots show the headings and CtaBand lead intact. The `text-[14px]` / `text-[16px]` changes break nothing.

## Design differences
- Layout, colours, borders, radii, hard shadows, stacking and section order match. The design render uses fallback fonts for Latin and different CJK wrapping, so heights are close but not identical. This conflicts with the implementor's "section heights match exactly" claim: section heights app vs design at 1440 ja: hero 917/917, about 489/504, features 763/770, proof 657/662, pages 576/582, band 333/333; at 375 ja: features 2215/2278, proof 1042/1073. The differences are line wrapping of text (the design render's fallback font vs the app's Zen Maru), not spacing. At 375 en the app's proof (1149) and hero (1606) are taller than the ja design, because the design render did not switch to English text (design en == ja), so en cannot be compared like for like.
- Expected differences: header and footer are now shown (layout); client name 念法幼稚園 vs the design's "Ninpo School"; the image caption likewise.

## Console / network / server
- No CSP messages, no console errors on either locale at either width. The only message is a 404 for `/favicon.ico` on first load at 375 ja (pre-existing, no favicon in repo).
- Server log: 0 MISSING_MESSAGE, no errors or warnings.

## Minor notes (not failing)
1. Hero bubble wrapper computes `display: block` at 601+, where the plan says `flex` (`.ph` is flex). The bubble visibly renders the same as the design, so cosmetic only.
2. Plan AC3 says no `home.`/`footer.` text on the page; confirmed. Heading-level check counted the proof section as having no heading, as designed.
