# Frost — urMail Official Workspace Theme (Deprecated)

> **Deprecated**: This theme is deprecated and no longer maintained. Current versions of [urMail](https://github.com/urApps-app/urmail) no longer support uploading, installing, or activating external `.urtheme` packages.

Version **4.0.1**. Historical workspace theme for [urMail](https://github.com/urApps-app/urmail) with glacier blue accents, sharp corners and a translucent top bar.

## Compatibility

Declared in `manifest.json` → `compatibility`:

| Field | Value | Meaning |
|---|---|---|
| `core_sdk` | `^3.0.0` | Core SDK range |
| `urmail_version` | `>=2.0.0 <3.0.0` | Supported urMail core version range |
| `tested_up_to` | `2.0.1` | Latest urMail core version tested against |
| `ui_contract` | `2` | Minimum core UI contract for stable `data-um-*` attributes and `--um-*` custom properties |

Frost is a base theme using Theme Manifest **v3**. Style variations apply through tokens and scoped CSS.

## Contents

- `manifest.json` — theme metadata, style variations (glacier / slate / aurora), config schema and token bindings
- `tokens.json` — Reference light and dark `--um-*` token set
- `assets/theme.css` — Stylesheet. Every top-level selector is rooted at `[data-urmail-skin="active"]` (dark mode: `:root[data-urmail-skin="active"].dark`); no `@import`, no external `url()`. The core CSS sanitizer enforces this at install and serve time.
- `i18n/` — `theme:frost` textdomain (`zh-CN`, `en`)
- `scripts/validate.mjs` — Static validation used by `make validate`
- `preview.png` — Preview thumbnail

## Develop

```bash
make validate
```

Version numbers in `manifest.json`, `package.json`, `package-lock.json` and this README must match; `make validate` enforces it.

## Pack

Use a `urmailctl` built from the core tag pinned in the release workflow.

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

Tag `v<manifest.version>`. The release workflow checks the tag, builds the pinned `urmailctl`, signs and publishes `frost.urtheme`, then requests a Catalog update.

## License

GNU Affero General Public License v3.0 — see [LICENSE](LICENSE).
