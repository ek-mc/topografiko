# Changelog

## [0.1.10] - 2026-12-29

### Fixed
- Update active development Vite 7.3.7 to 7.3.8 and Babel semver 6.3.1 to 6.3.2 for virtual-module injection and range-parsing denial of service advisories.

### Added
- Real geometry/projection, DXF/GeoJSON/KML export and tooling security regression tests in CI.
- Optional production-browser test for fixture-backed cadastral lookup/navigation and a real DXF download; KML/GeoJSON UI remains intentionally disabled.

### Upgrade Notes
- Development tooling patches only; no database, deployment configuration or application behavior changes.

## [0.1.9] - 2026-11-23

### Changed
- Remove unregistered, unused typography tooling and its vulnerable build-time selector-parser dependency.

### Upgrade Notes
- No application dependency upgrades, database connections or migrations.

## [0.1.8] - 2026-11-23

### Fixed
- Separate Pages build/deploy jobs, use unique build-attempt artifact identities and verify the exact artifact before publication.
- Expose deployed version/source metadata; validate pull requests without publishing.

## [0.1.7] - 2026-11-23

### Changed
- Remove unused Vitest tooling and its vulnerable development-only dependency graph; no application imports or test suites depend on it.

### Upgrade Notes
- Development tooling only; no runtime data or database migrations.

## [0.1.6] - 2026-11-11

### Changed
- Clean up legacy integration artifacts and development configuration.

### Upgrade Notes
- None.



## [0.1.5] - 2026-11-01

### Fixed
- Refresh compatible dependencies and the committed pnpm lockfile.
- Run reproducible pnpm installs and project checks in CI on Node.js 24.
- Preserve footprint narrowing inside overlap callbacks; remove an unreachable preview sidebar.

### Upgrade Notes
None.

## 0.1.3 - 2026-04-09

- Dependency cleanup: removed unused packages from runtime deps and removed leftover `@types/google.maps` dev dependency.
- Repository hygiene: refreshed `todo.md` to keep only active next steps.
- Repository metadata cleanup for clearer project positioning.

## 0.1.2 - 2026-04-07

- Added KAEK lookup improvements with parcel info enrichment.
- Added copy actions for key parcel fields.
- Improved parcel sketch layout and readability.

## 0.1.1 - 2026-04-06

- Added local enrichment maps for OTA office mapping and land-use labels.
- Improved parcel shape labeling and edge-length presentation.

## 0.1.0 - 2026-04-05

- Initial scaffold for Topografiko: KAEK-first lookup/export app extracted from the earlier map-heavy prototype.
- Focus shifted toward search, parcel data, and DXF/GeoJSON/KML export instead of map-first interaction.

## 2026-04-29

- Added basic GitHub Actions CI workflow (`.github/workflows/basic-ci.yml`).
- Maintenance: closed stale dependency PR queue for cleaner triage (where applicable).
