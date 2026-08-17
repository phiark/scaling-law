# User guide

## Enhance an image

1. Select an image or enable batch mode and select a folder.
2. Choose a pipeline, capability, and model.
3. Choose an output folder and parameters.
4. Start the task. Progress, cancellation, completion, and errors all use the same task event stream.

Two-pass mode runs the selected model twice for a single image. Batch mode processes compatible files in a directory and does not support two-pass execution.

## Custom NCNN models

Custom NCNN models require matching `.param` and `.bin` files with the same base name, for example `example.param` and `example.bin`. The folder itself may have any name. In Settings, choose the folder; incomplete pairs are ignored and cannot be executed.

## Pipelines and capabilities

The selector groups choices as pipeline → capability → model. The current release registers the inherited NCNN/Real-ESRGAN adapter. The schema supports future local pipelines for upscale, restore, denoise, deblur, and colorize without adding provider-specific IPC commands.

## GPU and tile settings

Start with the default GPU ID and tile size. If execution fails, copy the logs from Settings. A smaller tile size reduces peak memory use but may be slower.

## Network behavior

Image processing is local. The app performs no startup request, telemetry, remote news fetch, account login, or cloud upload. Update checks and downloads occur only after separate explicit actions. See [Privacy](PRIVACY.md).
