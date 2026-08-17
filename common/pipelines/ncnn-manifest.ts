import { PIPELINE_SCHEMA_VERSION, PipelineManifest } from "./types";

export const NCNN_PIPELINE_ID = "ncnn-realesrgan";

export const NCNN_MANIFEST: PipelineManifest = {
  schemaVersion: PIPELINE_SCHEMA_VERSION,
  id: NCNN_PIPELINE_ID,
  displayName: "NCNN / Real-ESRGAN",
  version: "1.0.0",
  author: {
    name: "Upscayl contributors and Real-ESRGAN contributors",
    homepage: "https://github.com/upscayl/upscayl-ncnn",
  },
  homepage: "https://github.com/upscayl/upscayl-ncnn",
  license: {
    spdx: "AGPL-3.0-only",
    notice: "See THIRD_PARTY_NOTICES.md for runtime and model attribution.",
  },
  capabilities: ["upscale", "restore", "denoise"],
  runtime: {
    kind: "bundled-cli",
    entrypoint: "upscayl-bin",
    managedPackage: {
      releaseRepository: "phiark/scaling-law",
      assetPattern: "scaling-law-runtime-ncnn-*-mac.zip",
      checksumAlgorithm: "sha256",
      requireMacCodeSignature: true,
    },
  },
  models: [
    {
      id: "upscayl-standard-4x",
      displayName: "Upscayl Standard",
      description: "Balanced restoration and 4x enlargement for photographs.",
      capabilities: ["upscale", "restore", "denoise"],
      scale: 4,
      source: "bundled",
    },
    {
      id: "upscayl-lite-4x",
      displayName: "Upscayl Lite",
      description: "A lighter 4x model for faster general-purpose enhancement.",
      capabilities: ["upscale", "restore"],
      scale: 4,
      source: "bundled",
    },
    {
      id: "high-fidelity-4x",
      displayName: "High Fidelity",
      description: "Preserves fine photographic texture while enlarging 4x.",
      capabilities: ["upscale", "restore"],
      scale: 4,
      source: "bundled",
    },
    {
      id: "remacri-4x",
      displayName: "Remacri",
      description:
        "General restoration with natural edges and restrained sharpening.",
      capabilities: ["upscale", "restore", "denoise"],
      scale: 4,
      source: "bundled",
    },
    {
      id: "ultramix-balanced-4x",
      displayName: "Ultramix Balanced",
      description: "A balanced mix for photographs and illustrated material.",
      capabilities: ["upscale", "restore", "denoise"],
      scale: 4,
      source: "bundled",
    },
    {
      id: "ultrasharp-4x",
      displayName: "Ultrasharp",
      description: "Stronger edge definition for already clean inputs.",
      capabilities: ["upscale", "restore"],
      scale: 4,
      source: "bundled",
    },
    {
      id: "digital-art-4x",
      displayName: "Digital Art",
      description:
        "Clean 4x enlargement for illustrations and digital artwork.",
      capabilities: ["upscale", "restore", "denoise"],
      scale: 4,
      source: "bundled",
    },
  ],
  formats: ["png", "jpg", "jpeg", "webp"],
  parameters: [
    {
      id: "scale",
      displayName: "Scale",
      type: "enum",
      default: 4,
      options: Array.from({ length: 16 }, (_, index) => index + 1).map(
        (value) => ({ label: `${value}x`, value }),
      ),
    },
    {
      id: "customWidth",
      displayName: "Custom width",
      type: "integer",
      minimum: 1,
    },
    {
      id: "tileSize",
      displayName: "Tile size",
      type: "integer",
      minimum: 0,
    },
    {
      id: "tta",
      displayName: "Test-time augmentation",
      type: "boolean",
      default: false,
    },
    {
      id: "passes",
      displayName: "Passes",
      type: "enum",
      default: 1,
      options: [1, 2].map((value) => ({ label: String(value), value })),
    },
  ],
};
