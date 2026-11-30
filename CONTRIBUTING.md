# Contributing to FitApp

Thank you for your interest in contributing to FitApp! This project is built as a protocol-style open source company where contributors earn from the revenue pool.

## Bounties

Select roadmap items have fixed-dollar bounties paid via a one-time [GitHub Sponsors](https://github.com/sponsors) sponsorship on PR merge. Bounties are **additive to** the revenue-pool points below — a bountied PR earns both. See [BOUNTIES.md](BOUNTIES.md) for the workflow (claiming, acceptance criteria, sizing).

Browse open bounties: [issues labeled `bounty`](https://github.com/nick-transition/fitapp/issues?q=is%3Aissue+label%3Abounty).

## How Contributors Earn (Phase 1 Scorecard)

FitApp allocates 25% of subscription revenue to the contributor pool. Contributions are scored using the unified Phase 1 scoring table:

| Contribution Type | Points | Notes / Policy |
|-------------------|--------|----------------|
| Large PR (200+ lines / new feature, major refactor) | 5 | Requires maintainer review and approval |
| Medium PR (50–200 lines) | 3 | Standard feature or bug fix |
| Small PR (< 50 lines / bug fix, minor improvement) | 1 | Small targeted fix |
| Documentation page (merged) | 1 | Per merged markdown/guide page (marked as proposal/Phase 1 standard) |
| Issue resolved | 1 | Per closed issue with substantive discussion |
| Code review | 1 | Per detailed code review |

> **Note on overlapping credit:** Each distinct contribution earns credit under its appropriate category. For example, a documentation PR that also resolves a linked issue receives credit for both the documentation page (1 pt) and the resolved issue (1 pt). Later-stage scoring ideas (such as tiered multipliers or automated metrics) are maintained as proposals in the `docs/proposals/` directory.

Payouts are calculated monthly based on your share of total points.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/fitapp.git`
3. Install dependencies: `flutter pub get && cd functions && npm install`
4. Start Firebase emulators: `firebase emulators:start`
5. Run the app: `flutter run -d chrome`

## Development Workflow

1. Create a branch from `main`: `git checkout -b feat/your-feature`
2. Make your changes
3. Run tests: `flutter test`
4. Push and open a PR against `main`
5. CI will run build checks automatically
6. Get a review and merge

## AI Usage Standards

We embrace AI-assisted development. When using AI tools:

- **Always disclose** AI tool usage in your PR using the template
- **Review all AI output** — you are responsible for the code you submit
- **Don't blindly commit** AI-generated code without understanding it
- **Security-sensitive code** (auth, payments, data access) must be human-reviewed
- **Tests** should validate AI-generated code independently

Recommended tools: Claude Code, GitHub Copilot, Cursor

## Code Standards

- Dart: Follow the [Effective Dart](https://dart.dev/effective-dart) guidelines
- TypeScript (Functions): Use strict mode, no `any` types
- Commits: Use conventional commits (`feat:`, `fix:`, `docs:`, `test:`)
- PRs: One feature/fix per PR, use the PR template

## License

By contributing, you agree that your contributions will be licensed under the AGPL-3.0 license.
