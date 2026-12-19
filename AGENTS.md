# Maintaining Sonexo

- Write the README, technical manual, wiki, changelog entries, release notes and other GitHub documentation in English. Keep product localization, source identifiers, URLs and executable commands intact.
- For each improvement or fix, update the main README, `docs/README.md` and the affected [wiki pages](https://github.com/sr3m/sonexo/wiki). The wiki has a separate Git history.
- Check `npm run cambio` and [CHANGELOG.md](CHANGELOG.md). Record each functional change once using `npm run cambio -- menor "Describe the fix"` or `npm run cambio -- importante "Describe the improvement"`. Its implementation, tests and documentation count together.
- Every ten minor changes increment the third number. When a group of important changes is ready, `npm run cambio -- grupo` increments the second. Reserve `npm run cambio -- radical "Describe the redesign"` for a fundamental change to the application.
- Keep the Vercel Speed Insights Real Experience Score above 90 on desktop and mobile. Run `npm run perf` before release, investigate regressions and verify the production P75 separately when available. Report the measured time window or any verification gap. Preserve measurement coverage and privacy preferences.
- Follow the [release process](docs/README.md#versioning). Verify tests and the build, preserve previous tags and link each release to the deployed commit.
