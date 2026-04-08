---
name: review-pr
description: "Reviews a GitHub PR against project rules and returns actionable feedback"
allowed-tools: Bash Read Write
---

# Skill: review-pr

## Trigger
When a PR is opened or user runs `node src/index.js review --pr <number>`

## Steps
1. Fetch PR diff, files, and description
2. Check: Are there tests for new code?
3. Check: Does code match style guide?
4. Check: Is PR description filled?
5. Check: Does it follow CONTRIBUTING.md?
6. Generate feedback (positive + negative + suggestions)
7. Post comment to PR
8. Commit audit log to `pr-review/PR-<number>` branch

## Output Format
```
Thanks for the PR! 🎉 / I found N issues:

✅ [What's good]
❌ [Issue 1] — [why it matters] — [exact fix]
❌ [Issue 2] — [why it matters] — [exact fix]

Fix these and I'll re-review! 📚
```
