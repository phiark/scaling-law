# Upscayl for macOS

A focused, macOS-only distribution of [Upscayl](https://github.com/upscayl/upscayl), maintained in the `phiark/scaling-law` repository.

This fork intentionally supports only macOS 12 or newer. Linux and Windows binaries, packaging targets, documentation, and release jobs have been removed so the project can concentrate on a reliable native Mac experience.

## Supported Macs

- macOS 12 Monterey or newer
- Apple silicon and Intel Macs through a universal application build
- A GPU supported by the bundled NCNN/Vulkan backend

Other operating systems are not supported by this repository. Use the [upstream project](https://github.com/upscayl/upscayl) if you need Linux or Windows builds.

## Install

Download the latest DMG from this repository's [Releases](https://github.com/phiark/scaling-law/releases), open it, and drag Upscayl to Applications.

Until signed and notarized artifacts are published, local builds may require you to right-click the app and choose **Open** the first time. See [Installation](docs/INSTALLATION.md) for details.

## Develop

Requirements:

- macOS 12+
- Node.js 18.20.5 (the version declared in `package.json`)
- npm
- Xcode Command Line Tools

```sh
git clone https://github.com/phiark/scaling-law.git
cd scaling-law
npm ci
npm run start
```

Useful commands:

```sh
npm run build          # TypeScript, schema validation, and renderer build
npm run dist           # Universal macOS DMG and ZIP
npm run dist:mac-arm64 # Apple-silicon-only build
npm run dist:mac-dev   # Unsigned Apple-silicon development package
```

The complete contributor workflow is in [Development](docs/DEVELOPMENT.md).

## Documentation

The documentation for this fork lives in the repository:

- [Installation](docs/INSTALLATION.md)
- [User guide](docs/USER-GUIDE.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)
- [Development](docs/DEVELOPMENT.md)

Issues and documentation corrections belong in this repository's [issue tracker](https://github.com/phiark/scaling-law/issues).

## Project policy

- macOS is the only supported desktop platform.
- Release artifacts are DMG, ZIP, PKG, or Mac App Store packages.
- Platform-specific changes must preserve both Apple silicon and Intel support unless a change explicitly targets one architecture.
- Linux and Windows support should be contributed upstream, not reintroduced here.

## License and attribution

This fork remains licensed under [AGPL-3.0](LICENSE).

Upscayl was created by Nayam Amarshe, TGS963, and its contributors. The image-processing backend and bundled models retain their respective upstream licenses and notices, including [Real-ESRGAN_LICENSE.txt](Real-ESRGAN_LICENSE.txt).

This repository is an independent macOS-focused fork and is not the official upstream distribution.
