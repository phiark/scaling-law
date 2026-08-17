# Troubleshooting

## The app does not open

- Confirm the Mac is running macOS 12 or newer.
- Re-download the DMG from this repository's Releases page.
- For an unsigned development build, right-click the app and choose **Open** once.

## Processing fails

1. Try a small PNG or JPEG with the default model and settings.
2. Confirm the output folder is writable and has free space.
3. Reset GPU ID and tile size to their defaults.
4. Copy the complete log from Settings and attach it to a new issue.

## Reset local settings

Use **Reset Settings** inside the app first. If the app cannot launch, quit it and move `~/Library/Application Support/Upscayl` aside. This removes local preferences; it does not delete your source or output images.

## Report a bug

Open an issue at <https://github.com/phiark/scaling-law/issues> and include:

- Mac model and chip
- macOS version
- app version or commit
- exact reproduction steps
- complete application logs

Remove private filenames or paths from logs before posting them publicly.
