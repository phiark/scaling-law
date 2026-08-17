import getModelScale from "../../common/check-model-scale";
import { EnhancementTaskParameters } from "../../common/pipelines/types";

export type NcnnArguments = {
  inputPath: string;
  outputPath: string;
  modelsPath: string;
  modelId: string;
  parameters: EnhancementTaskParameters;
};

export const buildNcnnArguments = ({
  inputPath,
  outputPath,
  modelsPath,
  modelId,
  parameters,
}: NcnnArguments): string[] => {
  const nativeScale = Number(getModelScale(modelId));
  const args = [
    "-i",
    inputPath,
    "-o",
    outputPath,
    ...(nativeScale !== parameters.scale && !parameters.customWidth
      ? ["-s", String(parameters.scale)]
      : []),
    "-m",
    modelsPath,
    "-n",
    modelId,
    ...(parameters.gpuId ? ["-g", parameters.gpuId] : []),
    "-f",
    parameters.format,
    ...(parameters.customWidth ? ["-w", String(parameters.customWidth)] : []),
    "-c",
    String(parameters.compression),
    ...(parameters.tileSize ? ["-t", String(parameters.tileSize)] : []),
    ...(parameters.tta ? ["-x"] : []),
  ];
  return args;
};
