## [1.3.1] - 2026-12-25

- Security updates: `proxy-addr`, `body-parser`, `brace-expansion`, `dompurify`, `cross-spawn`, `qs`, `moment`, `semver`
- Drop `node-gyp`, `tar` and `undici` from the runtime image (only needed to build `sqlite3`)

## [1.3.0] - 2026-08-30

- Docker image: Node 24 LTS on Debian Trixie (`node:24-trixie-slim`), `apt-get upgrade` on every build
- Drop npm/corepack/yarn from the runtime image (scan noise; unused at runtime)
- Refresh production dependencies and pin patched transitives (`tar`, `minimatch`, `brace-expansion`, `qs`, …)
- Bump `sqlite3` to 6.x so Node 24 has prebuilds (5.x falls back to a broken node-gyp on Python 3.13)
- Replace `uuid` with `crypto.randomUUID()`
- Replace unmaintained `express-routes-versioning` (Node `DEP0044` / `util.isArray` on startup)
- Publish `ghcr.io/rwjack/xbrowsersync-api` with scheduled rebuilds on the 1st and 15th

## [1.2.3] - 2024-08-29

- update node.js to to version 22
- update dependencies to latest versions
- replace node-sass with sass

## [1.2.2] - 2024-08-29
### Fixed
- Fixed a possible error during setup of mysql database (Thanks to [@technik-kvz](https://github.com/technik-kvz))

## [1.2.1] - 2023-12-08
### Fixed
- Fixed not possible updates, because of sync date conflicts

## [1.2.0] - 2023-11-23
### Changed
- Implement TypeORM for SQL based datastorage
- Update dependencies to latest versions