# Design reference files

These `.dc.html` files are the approved "Sunny Pop" design, exported from the Claude design canvas. They are **reference only** — never import them, never ship them.

| File | Page / part | Route in the Next.js app |
|---|---|---|
| `Main.dc.html` | トップ | `/` |
| `Teachers.dc.html` | 講師と安心 | `/teachers` |
| `Curriculum.dc.html` | カリキュラム | `/curriculum` |
| `HowItWorks.dc.html` | 導入の流れ・料金 | `/how-it-works` |
| `Faq.dc.html` | よくある質問 | `/faq` |
| `Contact.dc.html` | お問い合わせ | `/contact` |
| `Header.dc.html` | Shared header | layout |
| `Footer.dc.html` | Shared footer + mobile CTA bar | layout |

## How to read them

Each file is one page written in a small template format:

- **Markup** sits between `<x-dc>` and `</x-dc>`. Styles are inline (`style="…"`) — read them for exact spacing, sizes, radius, borders and colours. Shared CSS (breakpoints, `.ph` placeholders, animation) is in the `<helmet><style>` block.
- **`{{ holes }}`** are values from the script at the bottom. `{{t.something}}` is copy from the page's `dict()` → already extracted to `messages/*.json` under that page's namespace (e.g. `t.featTitle` on the Teachers page → `teachers.featTitle`). Other holes (`{{features}}`, `{{ageTabs}}`…) are computed in `renderVals()` — read it to see colours per item and interaction logic.
- **`<sc-for list="{{items}}" as="x">`** = map over an array. **`<sc-if value="{{cond}}">`** = conditional render.
- **`<dc-import name="Header" …>`** = the shared header/footer component (its own file).
- `onClick="{{handler}}"` etc. show what's interactive; the logic is in the script's `renderVals()`.
- In-design navigation uses `Teachers.dc.html` style links — map them to the real routes in the table above.
- Placeholders: striped `.ph` boxes are photo slots; their caption text is the shot description. `[square brackets]` in copy are facts still to be supplied.

## What the design does that the app should do differently

- Language: the design stores the choice in `localStorage`; the app uses real routes (`/` and `/en/...`) via next-intl.
- Inquiry preselect: the design uses `localStorage('hd-inq')`; the app uses `?type=trial|pricing|brochure|other`.
- Form: the design only fakes success; the app submits a Server Action (Phase 5).
- The design's `<html lang>`/title syncing is done by Next.js metadata and the `[locale]` layout.
