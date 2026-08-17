# Development and release

## Toolchain

- macOS 12+
- Node.js 18.20.5
- npm
- Xcode Command Line Tools

Install dependencies and start the Electron application:

```sh
npm ci
npm run start
```

## Validation

Run the production build before submitting changes:

```sh
npm run build
```

This compiles TypeScript, validates the generated schema, and builds the renderer.

## Packaging

```sh
npm run dist           # universal DMG and ZIP
npm run dist:dmg       # DMG
npm run dist:mac-zip   # universal ZIP
npm run dist:pkg       # PKG
npm run dist:mac-arm64 # Apple silicon
```

The release workflow publishes only macOS artifacts. Signing and notarization require the Apple credentials referenced by `.github/workflows/main.yml`; never commit certificates, provisioning profiles, or secrets.

## Platform boundary

Do not add Linux or Windows binaries, packaging targets, conditional UI, or support documentation to this fork. Cross-platform work belongs in the upstream Upscayl project.
