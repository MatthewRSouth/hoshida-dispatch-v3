# Design spec — "Sunny Pop" (おひさまポップ)

The `design/*.dc.html` files are the visual source of truth. This doc names what's in them so it can be built as components. Token names below match `src/app/globals.css`.

## Personality

Warm, bright and kid-friendly, but written for the school as buyer. Cream ground, sunny yellow and pastel sections, chunky navy outlines with hard offset shadows, pill buttons, rounded Japanese type, a few gently floating stickers. Never gradients, never emoji.

## Tokens

### Colour

| Token | Hex | Use |
|---|---|---|
| `cream` | #FFF8E7 | Page background, inner panels |
| `sun` | #FFE27A | Hero, voices, contact hero, highlight pills |
| `sun-deep` | #FFD66B | Dashed header border, dividers |
| `ink` | #23264A | Text, borders, hard shadows, dark panels |
| `ink-soft` | #4A4E72 | Secondary text, leads |
| `ink-muted` | #2E3358 | Small notes (※…) |
| `coral` | #FF7A59 | **Primary CTA** (ink text on coral — never white) |
| `blue` | #1F6BD1 | Selected tabs/chips (white text), active language |
| `blue-deep` | #164F9C | Links, "CURRICULUM/FAQ" eyebrows |
| `rose` | #A51F47 | Price accents, "PRICE/CALENDAR" eyebrows |
| `red` | #C2361A | Hero highlight word, step number 01 |
| `green` | #1E7A52 | Safety ticks, "TEACHERS & SAFETY" eyebrow, step 03 |
| `purple` | #4B36B8 | FAQ eyebrow |
| `brown` | #7A3300 | "VOICES/CONTACT" eyebrows |
| Tints | `peach` #FFE3DA · `sky` #DDF1FF · `mint` #DDF6EA · `lavender` #EEE8FF · `pink` #FFE3EC · `butter` #FFF1B8 · `mist` #F2F2F7 | Card and section backgrounds |
| Dots | `dot-sky` #7CC4FF · `dot-mint` #6FD9A8 · `dot-lilac` #B3A3FF | Feature number circles |
| Steps | `step-peach` #FFD3C4 · `step-sky` #C9E8FF · `step-mint` #C8F1DD · `step-lilac` #E2DAFF · `step-pink` #FFD1E0 (the first dot uses `sun`) | Hire-step dots on Teachers; Curriculum's lesson flow reuses them and adds `step-pink` for dot 6 |
| Apricot | `apricot` #FFE0C7 | Curriculum age theme card 3 (with `pink`, `butter`, `sky`) |
| Seasons (band / tint) | spring #FF8FB1 / #FFE9F0 · summer #5DB6F7 / #E3F3FF · autumn #FFA94D / #FFF1DE · winter #9CA8FF / #EEF0FF | 1年の流れ tabs and month rows |

### Type
- Family: **Zen Maru Gothic** 500 (body) / 700 (headings, buttons, labels). Line-height 1.75 body, 1.3–1.45 headings.
- Home h1: `clamp(30px, 4.2vw, 56px)`. Sub-page h1: `clamp(30px, 4vw, 50px)`. h2: `clamp(26px, 3.2vw, 40px)`. Card h3: 19–22px.
- Lead: 17–18px. Body: 15–16px. Notes: 13–14px (never smaller than 13px).
- Eyebrow: 14px, 700, letter-spacing 0.1em, uppercase English (e.g. `TEACHERS & SAFETY`), coloured per section.

### Shape and depth
- Radius: pill 999px · card 28px (`rounded-card`) · panel 36–40px (`rounded-panel`) · section top 64px (`rounded-section` on the top corners only).
- Borders: 3px ink on "pop" elements (CTA band, steps, panels, secondary buttons). 2px ink on small controls.
- Shadow: hard offset, no blur — `shadow-pop` (0 6px 0 ink), `shadow-pop-sm` (0 4px 0), `shadow-pop-md` (0 5px 0: hero CTAs, selected season tab), `shadow-pop-lg` (0 8px 0). Also `rounded-band` (40px, CtaBand) and `sand` (`#f1e4bf`, trust-tile border).

### Layout
- Containers: 1200px content (1240 for hero/header), 20px side padding; narrow sections 920–1120px.
- Section padding: 80–88px vertical on desktop.
- Grids: `repeat(auto-fit, minmax(min(100%, Npx), 1fr))` — N = 250 (features), 300–340 (cards), 420 (voices).
- Sections alternate background colour; coloured sections start with `rounded-t-section`.
- A wave SVG divider closes the Home hero into the cream ground.

### Breakpoints
- `< 1120px`: nav + header CTA hidden → menu button; fixed bottom CTA bar (電話 + 無料体験レッスン) appears; body gets 76px bottom padding.
- `< 600px`: decorative floating photo bubbles hidden.
- `< 420px`: compact header (smaller logo mark, tighter language buttons).

### Motion
- `animate-floaty` (5s) / `animate-floaty-slow` (6.5s, −2s delay) on stars, stickers and bubbles only. Disabled under `prefers-reduced-motion`.

## Components

### Layout
- **Header** — sticky, cream at 97% opacity, dashed `sun-deep` bottom border. Logo mark (coral circle + cream star) + "Hoshida Dispatch" + sub-line. Nav: 4 pill links, current page has `sun` background and `aria-current="page"`. Language switcher (white pill group, active = blue). Coral CTA with `shadow-pop-sm`. Menu button (46px) below 1120px opens a stacked menu with a full-width CTA.
- **Footer** — ink background, 3 columns (about + CTA · site map · company dl), © line.
- **MobileCtaBar** — fixed bottom, cream, 3px ink top border: outline "電話" (tel:) + coral "無料体験レッスン".
- **SkipLink** — visible on focus.

### UI primitives
- **Button** — `primary` (coral, ink text; hard shadow `shadow-pop-md` 5px for `lg`, `shadow-pop-sm` 4px for `md`/`sm`), `secondary` (white, 3px ink border, no shadow), `dark` (ink, white text, no shadow). Sizes `lg` 18px, `md` 17px, `sm` 16px. Pill, 700 weight, min-height 44px.
- **SectionHeading** — eyebrow (optional) + h2 + lead, centred, max-width 760px. Optional props, each defaulting to the original look: `size` (`lg` 40px / `md` 38px / `sm` 34px), `leading` (`snug` 1.4 / `body` 1.75, for headings that inherit the page line-height), `leadTone` (`soft` / `ink`), `width` (`md` 760px / `lg` 820px).
- **PageHero** — sub-pages: tinted panel with bottom 64px radius, breadcrumb (トップ › 現在のページ; the link is a 44px target with a negative margin so the nav stays 24.5px tall), eyebrow, h1 (optional `titleId` labels the section), lead, 4:3 photo with 6px white border.
- **Photo** — `src?`, `alt`, `caption`, `aspect`, `radius`, `tone` (yellow | blue | pink | green | purple). No `src` → striped placeholder (`.ph`, `.ph-*`) showing the caption; with `src` → `next/image`.
- **FactsStrip** — `<dl>` grid of label/value tiles in a white panel with ink border + `shadow-pop`.
- **CtaBand** — coral panel, `rounded-band` (40px), 3px ink border, `shadow-pop-lg`, heading + lead + 1–2 buttons. `size="lg"` (Home): padding 36 / `clamp(22px,5vw,52px)`, heading `clamp(22px,2.6vw,32px)`, 400px text basis; default `md` is unchanged.
- **Tabs** — pill tabs (white / blue selected with `shadow-pop-sm`) or season cards (band on top, tint background, selected = white + ink border + `shadow-pop-md`). ARIA tabs pattern.
- **Accordion** — white card, Q circle, +/− icon, ink border when open.
- **Pill / Badge** — small rounded labels (season, month, "導入園", "ねらい").

### Sections (by page)

**Home** (`home.*`): Hero (eyebrow pill, h1 with white tilted highlight, lead, 2 CTAs, note, blob photo + bubble + "えいごって、たのしい！" sticker, floating star) → FactsStrip → About (photo + 2 paragraphs) → FeatureGrid (4 cards: photo, number dot, title, text, "詳しく →" link) → Proof (ClientCard for 念法幼稚園 + featured VoiceCard with link to /teachers) → PageCards (4 linked cards) → CtaBand.

**Teachers** (`teachers.*`): PageHero (mint) → Who (2 paragraphs + trust FactsStrip) → TeacherCards (3, with message bubble) → HireSteps (5 numbered rows) → SafetyGrid (6 cards, green ticks) → Voices (2, labelled 母体校) → CtaBand.

**Curriculum** (`curriculum.*`): PageHero (sky) → Approach (4 pillar cards + note) → AgeCurriculum (4 tabs; panel: ねらい pill + goal + length pill, about paragraph, 4 season theme cards, phrase bubbles) → LessonFlow (6 steps with "why") → SeasonYear (4 season tabs; 3 month rows each with photo, event, activities, craft + word chips) → ParentsSection (3 items + rotated NewsletterSample card) → CtaBand.

**How it works** (`how.*`): PageHero (pink) → Steps (3 bordered cards with bullet points) + CTA → TrialInfo (photo + dl) → Timetable + RoleSplit → PriceBlock (factors, message, note, CTA, included list) → ContractList (dl) + FAQ link → CtaBand.

**FAQ** (`faq.*`): PageHero (lavender, no photo) → filter chips (すべて + 4 categories) → grouped accordions (coloured dot per group) → "still have a question" card (tel + contact).

**Contact** (`contact.*`): PageHero (sun, no photo) → ContactForm (ink panel: inquiry radio pills, fields, conditional fields — city/classes hidden for brochure, preferred dates only for trial — privacy checkbox, submit label per type, success panel) + aside (tap-to-call card, next-steps list, photo) → Privacy policy (dl).

## Interaction notes
- Inquiry type: `?type=trial|pricing|brochure|other` preselects the radio. Submit label and thank-you text change with the type.
- Curriculum default tab: 年中 (index 2). Season default: spring.
- FAQ: first question open by default; multiple can be open; filter hides other groups.
