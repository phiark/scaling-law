# Installation

## Requirements

- macOS 12 Monterey or newer
- Apple silicon or a 64-bit Intel Mac
- Free disk space for the app, runtimes, models, and generated images

The bundled NCNN runtime uses Vulkan through the macOS graphics compatibility layer. GPU compatibility can vary by Mac and macOS release.

## Install a release

1. Download a `.dmg`, `.zip`, or `.pkg` from [Scaling Law Releases](https://github.com/phiark/scaling-law/releases).
2. For a DMG, drag **Scaling Law** into Applications. For a ZIP, move the extracted app to Applications. For a PKG, follow the installer.
3. Launch Scaling Law from Applications.

Only install artifacts published by `phiark/scaling-law`. If macOS blocks an unsigned development build, right-click it, choose **Open**, and confirm. Do not bypass Gatekeeper for an untrusted file.

Mac App Store distribution is intentionally suspended; no upstream identifiers, provisioning profiles, or MAS entitlements are used.

## Local data

Scaling Law uses `~/Library/Application Support/Scaling Law`. It does not read or migrate the official Upscayl data directory.

## Remove

Move Scaling Law from Applications to the Trash. Its settings remain in the independent Application Support directory above. Remove that directory only when you also want to erase Scaling Law preferences and logs; source and output images elsewhere are unaffected.
