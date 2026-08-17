# Third-party notices

Scaling Law is a modified work. This file is part of the permanent attribution record and must ship with source and release documentation.

## Upscayl

- Project: [upscayl/upscayl](https://github.com/upscayl/upscayl)
- Original creators: Nayam Amarshe and TGS963
- Additional authors: all contributors recorded in the upstream and inherited Git history
- License: GNU Affero General Public License v3

Scaling Law began as a fork of Upscayl. The application identity, macOS distribution, network behavior, documentation, and execution architecture have been modified. No affiliation with or endorsement by the Upscayl project is implied.

The complete AGPL text is preserved in [LICENSE](LICENSE). Copyright remains with each contributor for their respective work.

## Upscayl NCNN backend

- Project: [upscayl/upscayl-ncnn](https://github.com/upscayl/upscayl-ncnn)
- Description: NCNN backend using the Real-ESRGAN architecture
- License: GNU Affero General Public License v3
- Bundled executable name: `upscayl-bin` (retained for provenance and compatibility)

Source is available from the project above. Release maintainers must record the exact source revision and SHA-256 for every refreshed runtime package; the runtime update script creates that provenance record.

## Real-ESRGAN

- Project: [xinntao/Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN)
- Copyright: 2021 Xintao Wang
- License: BSD 3-Clause

The complete license is preserved in [Real-ESRGAN_LICENSE.txt](Real-ESRGAN_LICENSE.txt).

## Bundled model files

The following inherited model identifiers are intentionally not renamed:

- `upscayl-standard-4x`
- `upscayl-lite-4x`
- `high-fidelity-4x`
- `remacri-4x`
- `ultramix-balanced-4x`
- `ultrasharp-4x`
- `digital-art-4x`

They are retained under `resources/models` with their upstream filenames so that attribution, compatibility, and model provenance are not obscured. Ultrasharp and Ultramix Balanced are credited upstream to Kim2091. Model-specific redistribution terms, when provided by an adapter or model package, must be recorded in its manifest and distributed beside the files.

## npm and Electron dependencies

The application also includes open-source packages listed in `package-lock.json`. Their package metadata and license files are included by the normal npm/Electron packaging process. Those packages are not endorsed by Scaling Law.
