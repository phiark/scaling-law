# Development and release

## Toolchain

- macOS 12+
- Node.js 18.20.5
- npm
- Xcode Command Line Tools

```sh
npm ci
npm run start
```

## Validation

```sh
npm run check
```

This runs Vitest, TypeScript and the production renderer build, locale schema validation, an offline-boundary scan, and a branding scan. Run `npm run dist:mac-dev` for an unsigned arm64 packaging smoke test.

## Packaging

```sh
npm run dist           # universal DMG and ZIP
npm run dist:mac-unsigned # unsigned universal DMG and ZIP validation
npm run dist:dmg       # DMG
npm run dist:mac-zip   # universal ZIP
npm run dist:pkg       # PKG
npm run dist:mac-arm64 # Apple silicon
```

Artifacts are named `scaling-law-<version>-mac.<ext>` and use Bundle ID `io.github.phiark.scalinglaw`. Mac App Store targets, identifiers, profiles, and entitlements must not be restored while MAS distribution is suspended.

Signing and notarization use the Apple credentials referenced by `.github/workflows/main.yml`. Never commit certificates or secrets. The release workflow publishes only on version tags.

Use `dist:mac-unsigned` for reproducible local packaging when no valid Developer ID is configured. It does not weaken tagged release requirements.

## Runtime provenance

Do not replace a bundled executable without recording its upstream repository/revision, release asset URL, and SHA-256. A managed package additionally requires a valid macOS code signature. Preserve all upstream licenses and model names.

## Platform and network boundaries

- Do not add Linux or Windows binaries, packaging, code paths, workflows, or support documentation.
- Do not add telemetry, accounts, cloud processing, remote news, or startup requests.
- All service adapters are loopback-only.
- New remote acquisition flows require an explicit user action and must use Scaling Law Releases.
