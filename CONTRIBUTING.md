# Contributing to PR-Educator

Thanks for wanting to contribute! PR-Educator eats its own dog food — all PRs are reviewed by the agent itself.

## Getting Started

1. Fork the repo
2. Create a branch: `git checkout -b feat/your-feature`
3. Make your changes
4. **Add tests** for any new functions
5. Run lint: `npm run lint`
6. Open a PR with a clear description

## PR Requirements

PR-Educator will auto-review your PR and check for:

- ✅ Tests for new functions
- ✅ JSDoc for public APIs
- ✅ ESLint passing
- ✅ Non-empty PR description

## Tests

```bash
npm test
```

## Code Style

We use ESLint. Run `npm run lint` before pushing.
