# User guide

## Upscale an image

1. Open Upscayl and select an input image.
2. Choose a model and scale.
3. Select an output folder.
4. Start the upscale and wait for processing to finish.

Batch mode applies the selected settings to every compatible image in a folder.

## Custom models

Custom NCNN models use a matching `.param` and `.bin` pair with the same base filename. Put the pair in a folder, open Settings, choose **Add Custom Models**, and select that folder.

## GPU and tile settings

Leave the GPU ID and tile size at their defaults first. If processing fails, copy the logs from Settings before changing these values. A smaller tile size reduces peak memory use but can make processing slower.

## Local data

Image processing is performed locally by the desktop application. Input and output paths remain on the Mac unless you explicitly use a network or synced folder.
