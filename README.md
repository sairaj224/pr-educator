# PR-Educator 🎓

> AI-powered PR review agent that auto-reviews pull requests, suggests exact fixes, generates missing tests, and educates contributors — turning first-time contributors into maintainers.

Built with [Claude](https://anthropic.com) by Anthropic.

---

## ✨ What It Does

When a PR is opened, PR-Educator:

1. **Fetches the PR** — diff, changed files, description, author
2. **Checks for missing tests** — flags new functions without test coverage
3. **Runs style checks** — integrates with ESLint if configured
4. **Reviews the description** — drafts one if it's empty
5. **Spots security issues** — hardcoded secrets, obvious bugs
6. **Posts an educational comment** — with exact code fixes, not vague feedback
7. **Saves an audit log** — every review is logged to `pr-reviews/`

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)
- [GitHub CLI](https://cli.github.com/) (`gh`) for live PR review

### Install

```bash
git clone https://github.com/YOUR_USERNAME/pr-educator.git
cd pr-educator
npm install
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### Run Demo (no GitHub CLI needed)

```bash
ANTHROPIC_API_KEY=your_key node src/index.js demo
```

This runs a mock PR through the full review pipeline so you can see PR-Educator in action immediately.

### Review a Real PR

```bash
gh auth login   # one-time setup
node src/index.js review --pr 42
```

### View Audit Log

```bash
node src/index.js audit
```

---

## 🤖 GitHub Actions (Auto-trigger)

To auto-review every PR in your repo:

1. Add your `ANTHROPIC_API_KEY` to your repo's **Settings → Secrets → Actions**
2. Copy the workflow file:

```bash
cp adapters/github-action.yml .github/workflows/pr-educator.yml
```

3. Push to your repo — PR-Educator will now comment on every new PR automatically.

---

## 📁 Project Structure

```
pr-educator/
├── src/
│   └── index.js              # Main agent entry point
├── tools/
│   ├── fetch-pr.js           # Fetches PR data via gh CLI
│   ├── github-comment.js     # Posts comments to GitHub
│   └── check-style.js        # Runs ESLint style checks
├── skills/
│   ├── review-pr/skill.md    # Skill: review pull requests
│   ├── suggest-fixes/skill.md # Skill: suggest exact fixes
│   └── write-tests/skill.md  # Skill: generate missing tests
├── templates/
│   ├── comment-good.md       # Template for passing PRs
│   └── comment-bad.md        # Template for PRs with issues
├── adapters/
│   └── github-action.yml     # GitHub Actions workflow
├── agent.yaml                # Agent spec
├── SOUL.md                   # Agent personality
├── RULES.md                  # Agent rules
└── pr-reviews/               # Audit logs (auto-created)
```

---

## 💬 Example Review Comment

```markdown
## 👋 Thanks for the PR, @new-contributor!

I found 3 issue(s) before this can merge:

### ❌ Issue 1: Missing Tests
**Why it matters:** New functions without tests make it hard to catch
regressions. If `addUser` breaks in the future, we won't know until
production.

**Fix:** Create `src/users.test.js`:
```js
describe('addUser', () => {
  it('should add a new user', () => {
    const result = addUser({ name: 'John' });
    expect(result).toHaveProperty('id');
  });
  it('should throw if name missing', () => {
    expect(() => addUser({})).toThrow('Name required');
  });
});
```

### ❌ Issue 2: Hardcoded Secret
**Why it matters:** Committing secrets to git is a security risk — even
if you delete it later, it stays in git history.

**Fix:** Use environment variables:
```js
// ❌ Before
const SECRET = 'hardcoded-secret-123';

// ✅ After
const SECRET = process.env.APP_SECRET;
```

Fix these and I'll re-review automatically! 📚
```

---

## ⚙️ Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | ✅ | Your Anthropic API key |
| `GH_TOKEN` / `GITHUB_TOKEN` | For Actions | GitHub token for posting comments |

---

## 🏗️ Built With

- [Claude claude-sonnet-4-20250514](https://anthropic.com) — AI review engine
- [GitHub CLI](https://cli.github.com/) — PR data fetching and commenting
- [GitHub Actions](https://github.com/features/actions) — Auto-trigger on PR open

---

## 📜 License

MIT — use it, fork it, improve it.
