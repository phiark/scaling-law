import fs from "fs";
import path from "path";
import { PipelineModel } from "../../common/pipelines/types";
import { PipelineValidationError } from "./pipeline-adapter";

export type CustomModelPair = {
  id: string;
  parameterFile: string;
  weightsFile: string;
};

export const findCustomModelPairs = (directory: string): CustomModelPair[] => {
  if (!directory || !fs.existsSync(directory)) return [];
  if (!fs.statSync(directory).isDirectory()) return [];

  const files = new Set(fs.readdirSync(directory));
  return [...files]
    .filter((file) => file.endsWith(".param"))
    .map((parameterFile) => parameterFile.slice(0, -".param".length))
    .filter((id) => files.has(`${id}.bin`))
    .sort((left, right) => left.localeCompare(right))
    .map((id) => ({
      id,
      parameterFile: path.join(directory, `${id}.param`),
      weightsFile: path.join(directory, `${id}.bin`),
    }));
};

export const listCustomModels = (directory?: string): PipelineModel[] =>
  directory
    ? findCustomModelPairs(directory).map(({ id }) => ({
        id,
        displayName: id,
        description: "Custom NCNN model loaded from a local .param/.bin pair.",
        capabilities: ["upscale", "restore", "denoise"],
        source: "custom",
      }))
    : [];

export const requireCustomModelPair = (
  directory: string | undefined,
  modelId: string,
): CustomModelPair => {
  if (!directory) {
    throw new PipelineValidationError(
      "CUSTOM_MODEL_DIRECTORY_REQUIRED",
      `Custom model ${modelId} requires a local model directory.`,
    );
  }

  const pair = findCustomModelPairs(directory).find(({ id }) => id === modelId);
  if (!pair) {
    throw new PipelineValidationError(
      "CUSTOM_MODEL_PAIR_INCOMPLETE",
      `Custom model ${modelId} must have matching ${modelId}.param and ${modelId}.bin files.`,
    );
  }
  return pair;
};
