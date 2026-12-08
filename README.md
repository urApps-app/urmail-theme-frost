# Frost — urMail Official Webmail Theme

Cool modern enterprise webmail theme for [urMail](https://github.com/urApps-app/urmail) with glacier blue accents, sharp corners, and floating card layout.

## Compatibility

- `theme_type`: `skin`
- `webmail_api`: `^1.1.0`
- `theme_sdk`: `^1.0.0`
- `urmail_version`: `*`

## Contents

- `manifest.json` — Theme Manifest v1 metadata and compatibility declarations
- `tokens.json` — Light and dark mode CSS custom property overrides
- `preview.png` — Theme preview thumbnail

## Build & Pack

Validate manifest and assets:

```bash
make validate
```

Pack and sign `.urtheme` archive (requires `urmailctl` and an Ed25519 signing key):

```bash
make pack
```

Override defaults if needed:

```bash
make pack URMAILCTL=/path/to/urmailctl SIGNING_KEY=/path/to/signing.key
```

The signed package is written to `dist/frost.urtheme`.

## Install

Install on a urMail instance:

```bash
urmailctl theme install dist/frost.urtheme
```

## License

GNU Affero General Public License v3.0 — see [LICENSE](LICENSE).
