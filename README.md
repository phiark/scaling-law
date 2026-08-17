# Scaling Law

[![Based on Upscayl](https://img.shields.io/badge/based%20on-Upscayl-6d28d9)](https://github.com/upscayl/upscayl)
[![macOS only](https://img.shields.io/badge/platform-macOS-111827)](docs/INSTALLATION.md)
[![AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-334155)](LICENSE)

Scaling Law is a local-first, extensible AI image-enhancement frontend for macOS. Its purpose is to connect current and future open-source enhancement pipelines to one consistent desktop workflow without sending images to a cloud service.

This repository is an independent fork of [Upscayl](https://github.com/upscayl/upscayl). The original developers and contributors remain permanently credited in the app, Git history, package metadata, and [third-party notices](THIRD_PARTY_NOTICES.md).

## Foundation status

The pre-rebrand foundation is implemented:

- Product identity: `Scaling Law`
- Bundle ID: `io.github.phiark.scalinglaw`
- Independent data directory: `~/Library/Application Support/Scaling Law`
- macOS 12+ only; universal Apple silicon and Intel builds
- DMG, ZIP, and PKG distribution; Mac App Store packaging is suspended
- No accounts, telemetry, Firebase, cloud processing, remote news, or startup network requests
- One adapter contract for manifests, model discovery, validation, execution, progress, cancellation, and errors
- The inherited NCNN/Real-ESRGAN pipeline is the only registered adapter in this phase

This phase does **not** claim to add new model families yet. It creates the stable adapter and runtime boundary needed to integrate them next.

## Current workflow

Scaling Law currently supports single-image, two-pass, and batch enhancement with the bundled NCNN pipeline. Custom NCNN models are discovered only when matching `.param` and `.bin` files share the same base name.

The pipeline schema already reserves the capabilities `upscale`, `restore`, `denoise`, `deblur`, and `colorize`. A pipeline may use:

- a bundled CLI;
- an explicitly selected external CLI; or
- an HTTP(S) service bound to loopback only.

Managed runtime packages must come from `phiark/scaling-law` Releases and pass SHA-256 and macOS code-signature verification. Downloads never run implicitly.

See [Architecture](docs/ARCHITECTURE.md) and [Pipeline integration](docs/PIPELINES.md).

## Install

Download a macOS artifact from [Releases](https://github.com/phiark/scaling-law/releases). Open the DMG and drag **Scaling Law** to Applications, or use the ZIP/PKG artifact appropriate for your environment.

Until signed and notarized artifacts are published, a local development build may require right-clicking the app and choosing **Open** once. See [Installation](docs/INSTALLATION.md).

## Develop

Requirements:

- macOS 12 or newer
- Node.js 18.20.5
- npm
- Xcode Command Line Tools

```sh
git clone https://github.com/phiark/scaling-law.git
cd scaling-law
npm ci
npm run start
```

Validation and packaging:

```sh
npm run check          # tests, production build, offline and branding checks
npm run dist           # universal DMG and ZIP
npm run dist:mac-unsigned # unsigned universal packaging validation
npm run dist:pkg       # PKG
npm run dist:mac-dev   # unsigned arm64 development app
```

## Documentation

- [Documentation index](docs/README.md)
- [Installation](docs/INSTALLATION.md)
- [User guide](docs/USER-GUIDE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Pipeline integration](docs/PIPELINES.md)
- [Privacy and network boundary](docs/PRIVACY.md)
- [Development and release](docs/DEVELOPMENT.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)

## License and attribution

Scaling Law remains licensed under [AGPL-3.0](LICENSE). It is a modified, independently maintained work based on Upscayl and is not an official Upscayl distribution.

Upscayl was created by Nayam Amarshe, TGS963, and its contributors. The NCNN backend, Real-ESRGAN code, and bundled model files retain their upstream names and notices. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [Real-ESRGAN_LICENSE.txt](Real-ESRGAN_LICENSE.txt).
