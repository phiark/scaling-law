# Troubleshooting

## The app does not open

- Confirm the Mac is running macOS 12 or newer.
- Download the artifact only from this repository's Releases page.
- For an unsigned development build, right-click the app and choose **Open** once.

## A pipeline is unavailable

The built-in pipeline probe verifies the bundled executable and models. If either is missing, reinstall the app. External CLIs must be executable. Local-service adapters must use `localhost`, `127.0.0.1`, or `::1`; remote hosts are rejected.

## Enhancement fails

1. Try a small PNG or JPEG with the default NCNN model.
2. Confirm the input exists and the output folder is writable.
3. Reset GPU ID and tile size.
4. For a custom model, confirm both same-named `.param` and `.bin` files exist.
5. Copy the complete Settings log into a new issue after removing private paths.

## Reset local settings

Use **Reset Settings** first. If the app cannot launch, quit it and move `~/Library/Application Support/Scaling Law` aside. The official Upscayl data directory is separate and untouched.

## Report a bug

Open an issue at <https://github.com/phiark/scaling-law/issues> with the Mac model/chip, macOS version, Scaling Law version or commit, reproduction steps, task error code, and sanitized logs.
