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

## [1.0.0] - 2026-12-10

### Added

- Display the repository creation date next to the repository name.
- Fallback insertion point when the visibility badge cannot be found.
- Guard against duplicate injection and stale responses after client-side
  navigation (`turbo:load`, `turbo:render`, `popstate`).
- Full userscript metadata block: `@license`, `@homepageURL`, `@supportURL`,
  `@updateURL`, `@downloadURL`, localized `@name:zh-CN` / `@description:zh-CN`.