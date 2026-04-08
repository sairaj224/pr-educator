---
name: suggest-fixes
description: "Generates exact code suggestions for common PR issues"
allowed-tools: Read Write
---

# Skill: suggest-fixes

## Common Issues & Fixes
| Issue | Action |
|-------|--------|
| Missing tests | Generate test template for project's framework |
| Lint errors | Run `npm run lint --fix` and show diff |
| Wrong indentation | Apply project's `.prettierrc` |
| Missing docs | Generate JSDoc comments |
| Empty PR description | Draft a description from the diff |
| Hardcoded secrets | Flag and suggest env var pattern |

## Output
Returns code blocks with exact, copy-pasteable fixes.

## Example
```js
// ❌ Before (missing JSDoc)
function addUser(data) { ... }

// ✅ After (with JSDoc)
/**
 * Adds a new user to the system.
 * @param {Object} data - User data
 * @param {string} data.name - User's full name
 * @returns {Object} Created user with id
 */
function addUser(data) { ... }
```
