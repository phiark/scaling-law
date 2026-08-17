#!/bin/bash

set -euo pipefail

release_api="https://api.github.com/repos/upscayl/upscayl-ncnn/releases/latest"
release_json=$(curl --fail --silent --show-error "$release_api")
release_tag=$(jq -r '.tag_name' <<<"$release_json")
release_url=$(jq -r '.html_url' <<<"$release_json")
assets_url=$(jq -r '.assets_url' <<<"$release_json")
download_url=$(
  curl --fail --silent --show-error "$assets_url" |
    jq -r '[.[] | select(.name | test("macos.*\\.zip$"; "i"))][0].browser_download_url'
)

if [[ -z "$download_url" || "$download_url" == "null" ]]; then
  echo "No macOS backend archive found in the latest release." >&2
  exit 1
fi

runtime_work_dir=$(mktemp -d)
trap 'rm -rf "$runtime_work_dir"' EXIT

archive="$runtime_work_dir/ncnn-macos.zip"
curl --fail --location --output "$archive" "$download_url"
unzip -q "$archive" -d "$runtime_work_dir/extracted"

binary=$(find "$runtime_work_dir/extracted" -type f -name upscayl-bin -print -quit)
if [[ -z "$binary" ]]; then
  echo "The macOS archive did not contain upscayl-bin." >&2
  exit 1
fi

install -m 755 "$binary" resources/mac/bin/upscayl-bin
runtime_sha=$(shasum -a 256 resources/mac/bin/upscayl-bin | awk '{print $1}')
updated_at=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

jq -n \
  --arg repository "https://github.com/upscayl/upscayl-ncnn" \
  --arg releaseTag "$release_tag" \
  --arg releaseUrl "$release_url" \
  --arg assetUrl "$download_url" \
  --arg sha256 "$runtime_sha" \
  --arg updatedAt "$updated_at" \
  '{schemaVersion: 1, repository: $repository, releaseTag: $releaseTag, releaseUrl: $releaseUrl, assetUrl: $assetUrl, sha256: $sha256, updatedAt: $updatedAt}' \
  > resources/mac/bin/SOURCE.json

echo "Updated the macOS NCNN runtime and resources/mac/bin/SOURCE.json"
