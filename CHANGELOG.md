# Changelog

All notable changes to DevHunter are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
aims to follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-12-13

The Precision Console redesign, applied page by page: landing, auth, and the
application workspace now share one visual language and one specimen dataset.

### Added

- Landing rebuilt around a dashboard specimen composed from the real
  MetricStrip, Sparkline, and StatusFunnel components over a single coherent
  sample dataset, compact enough to fit a laptop viewport.
- FAQ section (03) with a native `<details>` accordion that animates its
  height, plus a dark closing band that carries the final CTA and footer.
- Per-mode hand-drawn SVG artwork on the auth rail (desk scene for login,
  form scene for register) replacing the static list preview.
- Live preview row inside the add/edit application form, mirroring the saved
  card as you type.
- CSV export of the currently visible (filtered, sorted) applications.
- `/` keyboard shortcut to focus application search, with an on-field hint.
- Social preview meta tags with a generated 1200×630 card, and a complete
  icon set (SVG favicon, `.ico` fallback, apple-touch-icon) in brand colours.
- Client-side unit tests for dashboard analytics and CSV conversion
  (`node:test`, no new dependencies), and a GitHub Actions CI workflow
  running lint, both test suites, and the production build.

### Changed

- Feature section is now a status-first row (badge, meaning, count, share)
  instead of repeating the hero chart.
- Application header no longer restates the counts the MetricStrip directly
  below it already shows.
- Form dialog scrolls on short screens with a sticky action bar, and focuses
  the first field on open; failed submits focus the first invalid field.
- Loading skeletons follow the saved view mode and match measured panel
  heights on the dashboard and applications pages.

### Fixed

- Reduced-motion override for the FAQ animation lost the cascade to the
  rules it meant to override; it now applies after them.
- Dashboard skeleton heights no longer jump when data arrives on mobile.
- Favicon and standalone logo asset carried the retired indigo palette;
  both now use the stone tile and pine dot from the web logo.
- Retired components and exports (`ProductPanel`, its date formatter) removed
  once nothing rendered them.
