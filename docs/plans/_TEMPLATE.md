# <Feature name>

**Status:** Draft | Reviewed | Approved | Implemented | Verified
**Slug:** <feature-slug>
**Date:** YYYY-MM-DD

## Goal
<One or two sentences: who gets what, and why.>

## Non-goals
- <What this explicitly will not do.>

## Acceptance criteria
<!-- Testable by a person or a Playwright script. Observable behaviour, specific inputs/outputs, error states. -->
- [ ] **AC1:** Given <state>, when <action>, then <observable result>.
- [ ] **AC2:** ...
- [ ] **AC3 (error):** When <failure>, the user sees <message> and <nothing is lost>.

## Approach
<Short description of the design. Name existing patterns or modules to reuse.>

## Files to touch
| Path | New/Modified | Why |
|---|---|---|
| `src/...` | New | |

## Dependencies
<!-- New libraries only. Include evidence it's maintained. -->
| Package | Version | Last release | Why not something already in the repo |
|---|---|---|---|

## Risks
- **Security:** <auth, validation, secrets>
- **Data:** <migrations, loss>
- **Other:** <performance, browser/device support, unknowns>

## Open questions
- <For the human. "None" if none.>

## Deviations
<!-- Filled in by the implementor if reality differed from the plan. -->
