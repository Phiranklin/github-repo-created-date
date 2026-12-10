# GitHub Repository Creation Date

English | [简体中文](./README.zh-CN.md)

A lightweight userscript that displays a repository's **creation date** next to its name on GitHub, so you can tell at a glance whether a project is still maintained or long abandoned.

> GitHub does not show when a repository was created. This script reads that single field from the public REST API and renders it inline.

<!-- Add your own repository-header screenshot as assets/preview.png before publishing. -->
![Preview](assets/preview.png)

## Features

- Shows the creation date (e.g. `created at 2025-03-14`) beside the repository name.
- Falls back to inserting at the end of the repo title when the visibility badge is absent.
- Works on public repositories. Private repositories show `created at unavailable`, because the API is queried anonymously and cannot read them.
- Survives GitHub's client-side navigation (repository A → repository B) without duplicating elements or leaking a stale date.
- Stays silent on non-repository pages.

## Installation

1. Install a userscript manager — [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Install the script from one of the two channels below.
3. Open any public repository on GitHub. The creation date appears next to the repository name.

### Channel A — Greasy Fork (recommended)

Install from [Greasy Fork](https://greasyfork.org/zh-CN/scripts/610082-github-repository-creation-date). Scripts installed from there are updated by Greasy Fork itself.

### Channel B — GitHub (raw)

Open [`github-repo-created-date.user.js`](./github-repo-created-date.user.js) and let your manager prompt you to install it. Scripts installed this way are updated through the `@updateURL` declared in the metadata block.

## Usage

Nothing to configure. Navigate to a public repository home page and read the date in the header. Hovering the label shows the full UTC timestamp returned by the API.

## How it works

1. `getRepositoryName()` reads `owner/name` from GitHub's own `octolytics-dimension-repository_nwo` meta tag. If the tag is absent, the script does nothing — that is how non-repository pages are excluded.
2. `GET https://api.github.com/repos/:owner/:name` is fetched anonymously; only `created_at` is used.
3. The result is injected as a single `<span id="github-repo-created-at">`, guarded by `dataset.repo`, so repeated renders never stack elements.
4. A `requestToken` counter discards responses that arrive after the user has already navigated elsewhere.

No build step, no bundler, no `dist/`. The file you install is the file you audit.

## Limitations

- **The anonymous GitHub API allows 60 requests per hour per IP.** v1.0.0 has no cache by design, so heavy browsing of repository pages can exhaust the quota; the label then reads `created at unavailable`.
- The repository name is read from a GitHub-specific meta tag. If GitHub removes or renames it, the script silently does nothing — by design, it must never break the page.
- The creation date is a point-in-time fact and is never re-checked, so a cached value would never go stale. Caching is the natural next feature.

## Publishing (for the maintainer)

Greasy Fork has no write API. The listing is updated by pushing a **GitHub webhook**
to Greasy Fork, which then pulls the new code by itself:

1. Greasy Fork → your user page → Webhook info (sign-in required) for the URL and secret.
2. GitHub repo → Settings → Webhooks → Add webhook → paste the URL and secret,
   content type `application/json`, events: **push** and **release**.
3. Bump `@version`, push, tag — Greasy Fork picks up the new version.

If the webhook is not configured, the listing must be updated by hand:
Greasy Fork → the script → "Update" → paste the new source.

## Maintenance note

The `octolytics-dimension-repository_nwo` meta tag was re-verified against a live repository page on 2026-12-09. GitHub changes its header markup without notice; if the label stops appearing, that selector or the `h1` selectors in `getRepositoryTitle()` is the first thing to look at.

## Decisions

| Question | Choice | Why |
| --- | --- | --- |
| License | MIT | Maximum reuse; matches `@license` in the metadata block. |
| Code shape | Single file, no build | Greasy Fork requires complete, auditable source; a bundler adds risk without benefit. |
| Distribution | Greasy Fork + GitHub, both | Greasy Fork handles discovery and installation; GitHub holds the source and releases. |
| Update path | Greasy Fork rewrites `@updateURL`/`@downloadURL` for its installs; raw installs follow the metadata URLs | Two entry points, each with its own update chain. |
| Branch model | trunk-based (`main` + tags) | Single maintainer; Git Flow is pure overhead. |
| Versioning | SemVer, starting at 1.0.0 | The userscript updater only compares version numbers. |
| Match scope | `https://github.com/*/*` + runtime self-check | GitHub has no repository URL prefix to narrow against; `@match` cannot express exclusions. |
| CI | ESLint + release-on-tag + version/tag consistency check | Low cost, catches the most common silent release failure. |
| Cache | Deferred past v1.0.0 | Out of scope for 1.0.0 by explicit decision. |

## Contributing

Issues and pull requests are welcome at
<https://github.com/Phiranklin/github-repo-created-date/issues>.

Please include your browser, your userscript manager version, and the console output prefixed with `[GitHub Created Date]`.

## License

[MIT](./LICENSE)