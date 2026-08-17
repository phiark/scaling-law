#!/bin/bash

set -euo pipefail

release_api="https://api.github.com/repos/upscayl/upscayl-ncnn/releases/latest"
assets_url=$(curl --fail --silent --show-error "$release_api" | jq -r '.assets_url')
download_url=$(
  curl --fail --silent --show-error "$assets_url" |
    jq -r '[.[] | select(.name | test("macos.*\\.zip$"; "i"))][0].browser_download_url'
)

if [[ -z "$download_url" || "$download_url" == "null" ]]; then
  echo "No macOS backend archive found in the latest release." >&2
  exit 1
fi

work_dir=$(mktemp -d)
trap 'rm -rf "$work_dir"' EXIT

archive="$work_dir/upscayl-macos.zip"
curl --fail --location --output "$archive" "$download_url"
unzip -q "$archive" -d "$work_dir/extracted"

binary=$(find "$work_dir/extracted" -type f -name upscayl-bin -print -quit)
if [[ -z "$binary" ]]; then
  echo "The macOS archive did not contain upscayl-bin." >&2
  exit 1
fi

install -m 755 "$binary" resources/mac/bin/upscayl-bin
echo "Updated resources/mac/bin/upscayl-bin"
