---
description: Report placeholders, missing translations and leftover photo placeholders before launch
---

Audit the site's content and report — do not change anything.

1. List every string in `messages/ja.json` and `messages/en.json` that still contains `[` … `]` placeholders, grouped by namespace, with its key path.
2. Compare the two files' key trees and list keys that exist in one language but not the other.
3. Search `src/` for user-facing string literals that should be in the messages files (ignore classNames, URLs, aria attributes that already use translations).
4. List every `<Photo>` usage that has no real `src` yet.
5. Cross-check against `docs/CONTENT-TODO.md` and say which items there are now done.

Finish with a short "ready to launch?" verdict and the remaining blockers.
