# Hoshida Dispatch — site starter kit

Everything Claude Code needs to build the new Sunny Pop site in Next.js.

```
CLAUDE.md                    ← project rules Claude Code reads automatically
docs/PLAN.md                 ← 10-phase build plan with prompts and checks
docs/DESIGN.md               ← tokens, components, sections per page
docs/CONTENT-TODO.md         ← facts and photos still needed (91 placeholders, 52 shots)
docs/SECURITY.md             ← security plan: rate limiting, bot checks, headers/CSP, secrets, privacy
docs/RUNBOOK.md              ← what to do if the form is abused or a key leaks
docs/DECISIONS.md            ← stack choices and open questions
design/*.dc.html             ← the approved design (reference only) + README
messages/ja.json, en.json    ← all copy, extracted from the design
src/app/globals.css          ← Tailwind v4 design tokens
.env.example                 ← Resend + site settings
.claude/commands/            ← /build-page, /content-audit and /security-review for Claude Code
```

## Start

1. Scaffold: `npx create-next-app@latest` (TypeScript, ESLint, Tailwind, App Router, `src/`).
2. Copy this kit's files into the new project root (let `globals.css` replace the generated one).
3. Open Claude Code in the project and say: *"Read CLAUDE.md and docs/PLAN.md, then do Phase 1."*
4. Work through the phases in order, one per session. Meanwhile, work through Phase 0 and `docs/CONTENT-TODO.md`.
