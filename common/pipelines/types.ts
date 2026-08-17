import { imageFormats } from "../image-formats";

export const PIPELINE_SCHEMA_VERSION = 1 as const;

export type EnhancementCapability =
  | "upscale"
  | "restore"
  | "denoise"
  | "deblur"
  | "colorize";

export type PipelineRuntimeKind =
  | "bundled-cli"
  | "external-cli"
  | "localhost-service";

export type PipelineRuntime = {
  kind: PipelineRuntimeKind;
  entrypoint?: string;
  serviceUrl?: string;
  managedPackage?: {
    releaseRepository: "phiark/scaling-law";
    assetPattern: string;
    checksumAlgorithm: "sha256";
    requireMacCodeSignature: true;
  };
};

export type PipelineParameter = {
  id: string;
  displayName: string;
  type: "boolean" | "integer" | "number" | "string" | "enum";
  description?: string;
  default?: boolean | number | string;
  minimum?: number;
  maximum?: number;
  options?: Array<{ label: string; value: string | number }>;
};

export type PipelineModel = {
  id: string;
  displayName: string;
  description: string;
  capabilities: EnhancementCapability[];
  scale?: number;
  source: "bundled" | "custom" | "external";
  license?: string;
};

export type PipelineManifest = {
  schemaVersion: typeof PIPELINE_SCHEMA_VERSION;
  id: string;
  displayName: string;
  version: string;
  author: {
    name: string;
    homepage: string;
  };
  homepage: string;
  license: {
    spdx: string;
    notice: string;
  };
  capabilities: EnhancementCapability[];
  runtime: PipelineRuntime;
  models: PipelineModel[];
  formats: Array<(typeof imageFormats)[number]>;
  parameters: PipelineParameter[];
};

export type EnhancementTaskInput =
  | { kind: "file"; path: string }
  | { kind: "directory"; path: string };

export type EnhancementTaskParameters = {
  scale: number;
  customWidth?: number;
  gpuId?: string;
  format: (typeof imageFormats)[number];
  compression: number;
  tileSize?: number;
  tta: boolean;
  passes: 1 | 2;
  overwrite: boolean;
  copyMetadata: boolean;
  adapter?: Record<string, boolean | number | string>;
};

export type EnhancementTaskRequest = {
  pipelineId: string;
  capability: EnhancementCapability;
  modelId: string;
  input: EnhancementTaskInput;
  outputDirectory: string;
  customModelDirectory?: string;
  parameters: EnhancementTaskParameters;
};

export type EnhancementTask = EnhancementTaskRequest & {
  taskId: string;
  createdAt: string;
};

export type TaskStatus =
  | "queued"
  | "running"
  | "progress"
  | "completed"
  | "failed"
  | "cancelled";

export type TaskEvent = {
  taskId: string;
  status: TaskStatus;
  timestamp: string;
  progress?: number;
  stage?: string;
  message?: string;
  error?: {
    code: string;
    message: string;
  };
  outputPaths?: string[];
};

export type PipelineProbe = {
  pipelineId: string;
  available: boolean;
  runtime: PipelineRuntimeKind;
  version?: string;
  message?: string;
};

export type ModelListRequest = {
  pipelineId: string;
  customModelDirectory?: string;
};
