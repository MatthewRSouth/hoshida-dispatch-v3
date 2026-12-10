---
name: ship
description: Implement, verify and review an approved plan using the implementor, verifier and code-reviewer agents.
argument-hint: <feature-slug>
disable-model-invocation: true
---

Ship the approved plan `docs/plans/$ARGUMENTS.md`.

1. Check the plan's Status is `Approved`. If not, stop and tell me.
2. Use the **implementor** agent. Give it the plan's absolute path (`${CLAUDE_PROJECT_DIR}/docs/plans/$ARGUMENTS.md`), since it runs in a fresh worktree.
3. Use the **verifier** agent with the plan path and the worktree path the implementor reported.
4. If any criterion FAILs, send the failures back to the implementor (same worktree and branch) and verify again. Stop after 2 loops and report.
5. Use the **code-reviewer** agent with the plan, the branch and the worktree path.
6. If the verdict is REQUEST CHANGES with Blocking items, send them to the implementor once, then re-run verifier and reviewer.
7. Report: PR link, AC table (PASS/FAIL), reviewer verdict, anything left for me. Do not merge.
