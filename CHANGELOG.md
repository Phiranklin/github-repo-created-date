# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

- Cache `created_at` values per `owner/repo` to reduce anonymous API usage
  (60 requests/hour per IP).

  > Note: caching requires persistent storage. v1.0.0 runs with `@grant none`,
  > so this change must also switch the metadata block to
  > `@grant GM_getValue` + `@grant GM_setValue`. Bumping `@version` without
  > that switch would ship a cache that silently never persists.

## [1.0.1] - 2026-12-10

### Changed

- The release workflow now only publishes for `vMAJOR.MINOR.PATCH` tags. The
  tag filter was widened to `v*.*.*` and a strict SemVer check runs before
  anything is published, so tags like `v-test` or `v1.0` can no longer create
  a release.
- Release notes are now taken from this file's section for the released
  version, followed by a full commit-log link, instead of a bare
  "Full Changelog" pointer. When no matching section exists the workflow
  falls back to GitHub-generated notes.
- Both READMEs link the Greasy Fork listing and document the maintainer
  publishing flow (webhook or manual update).

### Notes

- No userscript code changed in this release. `@version` was bumped so the
  version number stays in step with the git tag.

## [1.0.0] - 2026-12-10

### Added

- Display the repository creation date next to the repository name.
- Fallback insertion point when the visibility badge cannot be found.
- Guard against duplicate injection and stale responses after client-side
  navigation (`turbo:load`, `turbo:render`, `popstate`).
- Full userscript metadata block: `@license`, `@homepageURL`, `@supportURL`,
  `@updateURL`, `@downloadURL`, localized `@name:zh-CN` / `@description:zh-CN`.