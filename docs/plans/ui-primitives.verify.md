# ui-primitives verify

Branch feat/ui-primitives @ aec004f. Overall: **PASS**

Runs: `npm test` 57/57 passed (9 files). `PLAYWRIGHT_CHROME_PATH=/usr/bin/google-chrome npm run test:e2e` 90/90 passed. Independent spot-checks used ad-hoc Playwright scripts in /tmp/verify3 against the same production build.

| AC | Result | Evidence |
|---|---|---|
| AC1 | PASS (suite) | e2e primitives.spec |
| AC2 | PASS (independent) | prod build, no flag: /kitchen-sink and /en/kitchen-sink -> 404. VERCEL_ENV=production + ENABLE_KITCHEN_SINK=1 -> 404 both. Flag only -> 200 both. Vitest gate tests pass. |
| AC3 | PASS (suite) | |
| AC4 | PASS (suite) | |
| AC5 | PASS with notes | screenshots exist; see Design differences |
| AC6 | PASS (suite); no horizontal scroll at 375 re-confirmed on both locales | |
| AC7 | PASS (suite) | legacy-tokens test |
| AC8 | PASS (suite) | |
| AC9 | PASS (suite) | |
| AC10 | PASS (independent + suite) | Age tabs at 375 and 1440, ja and en: ArrowRight from last wraps to first (focus + aria-selected), ArrowLeft from first wraps to last, Home/End move focus and selection, one visible panel per tablist. |
| AC11 | PASS (suite) | |
| AC12 | PASS (suite) | |
| AC13 | PASS (independent + suite) | Item 1 open; Enter on item 2 opens it and item 1 stays open; Space closes it; focus stays on the trigger; aria-controls resolves to an element in the DOM in every state (7 triggers). |
| AC14 | PASS (independent) | axe on /kitchen-sink and /en/kitchen-sink at 375 and 1440, before and after last tab + all accordion items open: 0 violations (with the documented `div.fixed.bottom-0` exclusion). |
| AC15 | PASS (independent + suite) | No CSP console messages before or after interaction. |
| AC16 | PASS (suite) | |
| AC17 | PASS (suite) | whole e2e suite green |
| AC18 | PASS (suite for test; lint/typecheck/build not re-run, build was fresh for e2e) | |

## Design differences beyond the plan's Deviations
Compared Button, PageHero, CtaBand, Tabs pairs (1440 ja).
- Button: colours, borders, pill radius, hard shadow match. The design crop is zoomed (Main hero), so absolute size cannot be compared; the app shows all variants.
- PageHero: tint, 64px rounded bottom, white-bordered striped photo and breadcrumb match. The title wraps earlier in the app ("組 / み" orphan) because KS nests it in a 1160px column (already known). No other differences.
- CtaBand: coral, ink border, hard shadow, dark and secondary buttons match. The app band wraps the heading at 1160px wide ("...体験レッス / ンで。"), caused by the KS column plus two buttons; the design has one button and more room. Nothing structural.
- Tabs: the design capture is the whole curriculum section, not the primitive alone, so it is not a like-for-like pair. Pill tabs (3px ink border, selected blue with hard shadow) match. Season cards (coloured top band, tint, selected white + ink border + shadow) match. KS shows an ink-bordered cream panel under the season tabs that the design does not have there (demo styling through `panelClassName`; harmless).
- No unexplained colour, border, radius or shadow differences found.

## Console / network
- Console: no errors, no CSP messages. One `404` resource on first load of the first page in a fresh browser: `/favicon.ico` (no favicon in the repo). Pre-existing, not from this branch.
- No failed requests otherwise.

## Notes
- Two tabpanels are visible on KS at once (one per tablist: age tabs and season tabs), expected.
- Servers I started on 3001-3004 were stopped.

Scaffold friction:
- None
