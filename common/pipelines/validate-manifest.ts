import { imageFormats } from "../image-formats";
import {
  EnhancementCapability,
  PIPELINE_SCHEMA_VERSION,
  PipelineManifest,
  PipelineParameter,
} from "./types";

const CAPABILITIES = new Set<EnhancementCapability>([
  "upscale",
  "restore",
  "denoise",
  "deblur",
  "colorize",
]);
const RUNTIME_KINDS = new Set([
  "bundled-cli",
  "external-cli",
  "localhost-service",
]);
const MODEL_SOURCES = new Set(["bundled", "custom", "external"]);
const PARAMETER_TYPES = new Set([
  "boolean",
  "integer",
  "number",
  "string",
  "enum",
]);
const ID_PATTERN = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/;
const PARAMETER_ID_PATTERN = /^[a-z][A-Za-z0-9]*(?:[._-][A-Za-z0-9]+)*$/;

export class PipelineManifestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PipelineManifestError";
  }
}

const fail = (manifestId: string, message: string): never => {
  throw new PipelineManifestError(`Manifest ${manifestId}: ${message}`);
};

function requireString(
  manifestId: string,
  label: string,
  value: unknown,
): asserts value is string {
  if (typeof value !== "string" || !value.trim()) {
    fail(manifestId, `${label} must be a non-empty string.`);
  }
}

const requireUniqueIds = (
  manifestId: string,
  label: string,
  ids: string[],
): void => {
  if (new Set(ids).size !== ids.length) {
    fail(manifestId, `${label} IDs must be unique.`);
  }
};

const validateDefault = (
  manifestId: string,
  parameter: PipelineParameter,
): void => {
  if (parameter.default === undefined) return;
  const defaultType = typeof parameter.default;
  const valid =
    (parameter.type === "boolean" && defaultType === "boolean") ||
    (["integer", "number"].includes(parameter.type) &&
      defaultType === "number") ||
    (parameter.type === "string" && defaultType === "string") ||
    (parameter.type === "enum" &&
      parameter.options?.some(({ value }) => value === parameter.default));
  if (!valid) {
    fail(manifestId, `parameter ${parameter.id} has an invalid default value.`);
  }
};

export const assertPipelineManifest = (manifest: PipelineManifest): void => {
  const manifestId = manifest?.id || "<unknown>";
  if (manifest.schemaVersion !== PIPELINE_SCHEMA_VERSION) {
    fail(manifestId, `schemaVersion must be ${PIPELINE_SCHEMA_VERSION}.`);
  }
  if (!ID_PATTERN.test(manifestId)) {
    fail(manifestId, "id must be a lowercase stable identifier.");
  }
  requireString(manifestId, "displayName", manifest.displayName);
  requireString(manifestId, "version", manifest.version);
  requireString(manifestId, "author.name", manifest.author?.name);
  requireString(manifestId, "author.homepage", manifest.author?.homepage);
  requireString(manifestId, "homepage", manifest.homepage);
  requireString(manifestId, "license.spdx", manifest.license?.spdx);
  requireString(manifestId, "license.notice", manifest.license?.notice);

  if (!manifest.capabilities?.length) {
    fail(manifestId, "at least one capability is required.");
  }
  if (manifest.capabilities.some((item) => !CAPABILITIES.has(item))) {
    fail(manifestId, "contains an unsupported capability.");
  }
  requireUniqueIds(manifestId, "capability", manifest.capabilities);

  if (!RUNTIME_KINDS.has(manifest.runtime?.kind)) {
    fail(manifestId, "runtime.kind is invalid.");
  }
  if (
    ["bundled-cli", "external-cli"].includes(manifest.runtime.kind) &&
    !manifest.runtime.entrypoint
  ) {
    fail(manifestId, `${manifest.runtime.kind} requires an entrypoint.`);
  }
  if (
    manifest.runtime.kind === "localhost-service" &&
    !manifest.runtime.serviceUrl
  ) {
    fail(manifestId, "localhost-service requires a serviceUrl.");
  }
  const managed = manifest.runtime.managedPackage;
  if (
    managed &&
    (managed.releaseRepository !== "phiark/scaling-law" ||
      !managed.assetPattern ||
      managed.checksumAlgorithm !== "sha256" ||
      managed.requireMacCodeSignature !== true)
  ) {
    fail(manifestId, "managedPackage does not satisfy the release policy.");
  }

  requireUniqueIds(
    manifestId,
    "model",
    manifest.models.map(({ id }) => id),
  );
  for (const model of manifest.models) {
    if (!ID_PATTERN.test(model.id)) fail(manifestId, "model id is invalid.");
    requireString(
      manifestId,
      `model ${model.id} displayName`,
      model.displayName,
    );
    requireString(
      manifestId,
      `model ${model.id} description`,
      model.description,
    );
    if (!MODEL_SOURCES.has(model.source)) {
      fail(manifestId, `model ${model.id} has an invalid source.`);
    }
    if (!model.capabilities.length) {
      fail(manifestId, `model ${model.id} requires a capability.`);
    }
    if (
      model.capabilities.some((item) => !manifest.capabilities.includes(item))
    ) {
      fail(
        manifestId,
        `model ${model.id} declares a capability outside the pipeline.`,
      );
    }
    if (model.scale !== undefined && model.scale <= 0) {
      fail(manifestId, `model ${model.id} scale must be positive.`);
    }
  }

  if (!manifest.formats.length) fail(manifestId, "a format is required.");
  if (manifest.formats.some((format) => !imageFormats.includes(format))) {
    fail(manifestId, "contains an unsupported image format.");
  }
  requireUniqueIds(manifestId, "format", manifest.formats);

  requireUniqueIds(
    manifestId,
    "parameter",
    manifest.parameters.map(({ id }) => id),
  );
  for (const parameter of manifest.parameters) {
    if (!PARAMETER_ID_PATTERN.test(parameter.id)) {
      fail(manifestId, "parameter id is invalid.");
    }
    requireString(
      manifestId,
      `parameter ${parameter.id} displayName`,
      parameter.displayName,
    );
    if (!PARAMETER_TYPES.has(parameter.type)) {
      fail(manifestId, `parameter ${parameter.id} has an invalid type.`);
    }
    if (parameter.type === "enum" && !parameter.options?.length) {
      fail(manifestId, `enum parameter ${parameter.id} requires options.`);
    }
    if (
      parameter.minimum !== undefined &&
      parameter.maximum !== undefined &&
      parameter.minimum > parameter.maximum
    ) {
      fail(manifestId, `parameter ${parameter.id} has an invalid range.`);
    }
    validateDefault(manifestId, parameter);
  }
};
