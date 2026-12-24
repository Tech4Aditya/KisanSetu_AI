# Contributing to KisanSetu

Thank you for considering a contribution. KisanSetu is developed by **AGILE**.
We value practical improvements, clear documentation, tested code and
responsible use of agricultural information.

## Before you start

1. Check existing issues and pull requests to avoid duplicate work.
2. For substantial changes, open an issue first and describe the problem and
   proposed approach.
3. Do not commit secrets, private farmer information, API keys, local database
   files or `.env` files.
4. For agricultural recommendations or datasets, include provenance, units,
   geography, crop/variety and the date/version where applicable.

## Development workflow

```bash
git checkout -b feature/short-description
# Make your changes
# Run the relevant tests and checks
git add .
git commit -m "Add: short description"
git push -u origin feature/short-description
```

Then open a pull request against the repository's default branch.

## Pull request checklist

- [ ] The change solves a clearly described problem.
- [ ] Code follows the existing project structure and conventions.
- [ ] Relevant tests have been added or updated.
- [ ] Existing tests pass.
- [ ] Documentation and screenshots are updated where needed.
- [ ] No secrets, credentials or personal farmer data are included.
- [ ] External data sources and licenses are documented.
- [ ] Agricultural claims are sourced and uncertainty/limitations are visible.

## Agricultural data and safety

Do not present illustrative values as verified facts. Any new crop, fertilizer,
yield, price, weather or scheme data should include a credible source and
appropriate metadata. Nutrient recommendations, crop-protection guidance and
scheme eligibility claims require particular care and should be reviewed
against current official or qualified local guidance.

KisanSetu is an informational decision-support project, not a replacement for
agricultural experts, government authorities or official scheme portals.

## Commit messages

Use short, descriptive messages. Suggested prefixes:

- `Add:` new functionality
- `Fix:` bug fixes
- `Docs:` documentation
- `Test:` tests
- `Refactor:` internal restructuring
- `Security:` security improvements

## Code of conduct

Be respectful, constructive and inclusive. Critique ideas and implementation,
not people. Harassment, discrimination, intimidation and personal attacks are
not acceptable in project discussions.
