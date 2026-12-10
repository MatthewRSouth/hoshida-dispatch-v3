---
name: plan
description: Plan a feature with the planner and plan-reviewer agents, then stop for human approval.
argument-hint: <feature description>
disable-model-invocation: true
---

Plan this feature: $ARGUMENTS

1. Use the **planner** agent to write `docs/plans/<feature-slug>.md` from the request above.
2. Use the **plan-reviewer** agent on that file.
3. Show me the reviewer's 5-line summary and open questions exactly as returned.
4. Stop. Do not implement. When I approve, set the plan's Status to `Approved` and I'll run `/ship <feature-slug>`.
