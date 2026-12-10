# Frost — urMail Official Workspace Theme

Version **3.1.0**. Cool modern enterprise theme for [urMail](https://github.com/urApps-app/urmail) with glacier blue accents, sharp corners, a translucent top bar and a floating sidebar option.

## Compatibility

Declared in `manifest.json` → `compatibility`:

| Field | Value | Meaning |
|---|---|---|
| `core_sdk` | `^2.0.0` | Core SDK range |
| `urmail_version` | `*` | Any urMail core that satisfies the other constraints |
| `ui_contract` | `1` | Minimum core UI contract (stable `data-um-*` attributes and `--um-*` custom properties). A core that provides a lower contract falls back to the built-in default theme. |

Frost uses Theme Manifest **v2** (`schema_version: 2`, `kind: "theme"`). It only relies on the public UI contract; it does not target core-internal class names or component internals.

## Contents

- `manifest.json` — Theme Manifest v2: metadata, regions, style variations (glacier / slate / aurora), config schema, token bindings
- `tokens.json` — Reference light and dark `--um-*` token set
- `assets/theme.css` — Stylesheet. Every top-level selector is rooted at `[data-urmail-skin="active"]` (dark mode: `:root[data-urmail-skin="active"].dark`); no `@import`, no external `url()`. The core CSS sanitizer enforces this at install and serve time.
- `src/theme.tsx` → `dist/theme.mjs` — ESM entry (workspace home template wrapper + hero region), built with esbuild; `@urmail/*` and `react` are provided by the core runtime
- `i18n/` — `theme:frost` textdomain (`zh-CN`, `en`)
- `scripts/validate.mjs` — Static validation used by `make validate`
- `preview.png` — Preview thumbnail

## Develop

```bash
npm ci
make validate        # builds dist/theme.mjs, then checks manifest / CSS scope / i18n / versions
```

Version numbers in `manifest.json`, `package.json`, `package-lock.json` and this README must match; `make validate` enforces it.

## Pack

Use a `urmailctl` built from the pinned core tag (CI uses `v1.3.0`):

```bash
# unsigned test package, written outside the repository
../../urmail/bin/urmailctl theme pack --dir . --out /tmp/frost.urtheme

# signed release package (requires the official Ed25519 key; done by CI)
make pack URMAILCTL=/path/to/urmailctl SIGNING_KEY=/path/to/signing.key
```

`theme pack` runs the same manifest parser and CSS sanitizer the server uses, so a package that packs is accepted by `theme install`.

## Install

```bash
urmailctl theme install dist/frost.urtheme
```

## Release

Tag `v<manifest.version>` (e.g. `v3.1.0`); the release workflow checks that the tag equals `manifest.json` `version`, builds `urmailctl` from the pinned core ref, signs and publishes `frost.urtheme`. The catalog entry (digest required, no same-version overwrite) is synced afterwards — see the core repository's `docs/plugin-release-runbook.md`.

## License

GNU Affero General Public License v3.0 — see [LICENSE](LICENSE).
