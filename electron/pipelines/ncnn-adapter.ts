import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import {
  EnhancementTask,
  PipelineModel,
  PipelineProbe,
} from "../../common/pipelines/types";
import {
  NCNN_MANIFEST,
  NCNN_PIPELINE_ID,
} from "../../common/pipelines/ncnn-manifest";
import decodePath from "../../common/decode-path";
import { copyMetadata } from "../utils/copy-metadata";
import { execPath, modelsPath } from "../utils/get-resource-paths";
import logit from "../utils/logit";
import showNotification from "../utils/show-notification";
import {
  PipelineAdapter,
  PipelineRunContext,
  PipelineValidationError,
  TaskCancelledError,
} from "./pipeline-adapter";
import { listCustomModels, requireCustomModelPair } from "./custom-models";
import { buildNcnnArguments } from "./ncnn-arguments";

const outputLabel = (task: EnhancementTask): string =>
  task.parameters.customWidth
    ? `${task.parameters.customWidth}px`
    : `${task.parameters.scale}x`;

const outputForFile = (task: EnhancementTask): string => {
  const parsed = path.parse(decodePath(task.input.path));
  return path.join(
    decodePath(task.outputDirectory),
    `${parsed.name}_scaling-law_${outputLabel(task)}_${task.modelId}.${task.parameters.format}`,
  );
};

const outputForDirectory = (task: EnhancementTask): string =>
  path.join(
    decodePath(task.outputDirectory),
    `scaling-law_${task.parameters.format}_${task.modelId}_${outputLabel(task)}`,
  );

const parseProgress = (value: string): number | undefined => {
  const match = value.match(/(?:^|\s)(\d{1,3}(?:\.\d+)?)%/);
  if (!match) return undefined;
  return Math.max(0, Math.min(100, Number(match[1])));
};

export class NcnnAdapter implements PipelineAdapter {
  readonly manifest = NCNN_MANIFEST;

  async probe(): Promise<PipelineProbe> {
    const available =
      fs.existsSync(execPath) &&
      this.manifest.models.every(
        ({ id }) =>
          fs.existsSync(path.join(modelsPath, `${id}.param`)) &&
          fs.existsSync(path.join(modelsPath, `${id}.bin`)),
      );
    return {
      pipelineId: NCNN_PIPELINE_ID,
      available,
      runtime: this.manifest.runtime.kind,
      version: this.manifest.version,
      message: available
        ? "Bundled NCNN runtime is ready."
        : "Bundled NCNN runtime or models are missing.",
    };
  }

  async listModels(customModelDirectory?: string): Promise<PipelineModel[]> {
    return [...this.manifest.models, ...listCustomModels(customModelDirectory)];
  }

  async validate(task: EnhancementTask): Promise<void> {
    if (task.pipelineId !== this.manifest.id) {
      throw new PipelineValidationError(
        "PIPELINE_MISMATCH",
        `Task pipeline ${task.pipelineId} does not match ${this.manifest.id}.`,
      );
    }
    if (!this.manifest.capabilities.includes(task.capability)) {
      throw new PipelineValidationError(
        "CAPABILITY_UNSUPPORTED",
        `${this.manifest.displayName} does not support ${task.capability}.`,
      );
    }
    if (!fs.existsSync(execPath)) {
      throw new PipelineValidationError(
        "RUNTIME_UNAVAILABLE",
        "The bundled NCNN runtime is missing.",
      );
    }
    try {
      fs.accessSync(execPath, fs.constants.X_OK);
    } catch {
      throw new PipelineValidationError(
        "RUNTIME_NOT_EXECUTABLE",
        "The bundled NCNN runtime is not executable.",
      );
    }

    const inputPath = decodePath(task.input.path);
    const outputDirectory = decodePath(task.outputDirectory);
    if (!fs.existsSync(inputPath)) {
      throw new PipelineValidationError(
        "INPUT_NOT_FOUND",
        `Input does not exist: ${inputPath}`,
      );
    }
    const inputStats = fs.statSync(inputPath);
    if (
      (task.input.kind === "file" && !inputStats.isFile()) ||
      (task.input.kind === "directory" && !inputStats.isDirectory())
    ) {
      throw new PipelineValidationError(
        "INPUT_KIND_MISMATCH",
        `Input is not a ${task.input.kind}: ${inputPath}`,
      );
    }
    if (task.input.kind === "directory" && task.parameters.passes === 2) {
      throw new PipelineValidationError(
        "MULTIPASS_BATCH_UNSUPPORTED",
        "Two-pass enhancement is only available for a single image.",
      );
    }
    if (!fs.existsSync(outputDirectory)) {
      throw new PipelineValidationError(
        "OUTPUT_DIRECTORY_NOT_FOUND",
        `Output directory does not exist: ${outputDirectory}`,
      );
    }
    try {
      fs.accessSync(outputDirectory, fs.constants.W_OK);
    } catch {
      throw new PipelineValidationError(
        "OUTPUT_DIRECTORY_NOT_WRITABLE",
        `Output directory is not writable: ${outputDirectory}`,
      );
    }
    if (!this.manifest.formats.includes(task.parameters.format)) {
      throw new PipelineValidationError(
        "FORMAT_UNSUPPORTED",
        `Output format ${task.parameters.format} is not supported.`,
      );
    }
    if (
      !Number.isInteger(task.parameters.scale) ||
      task.parameters.scale < 1 ||
      task.parameters.scale > 16
    ) {
      throw new PipelineValidationError(
        "SCALE_UNSUPPORTED",
        "Scale must be an integer from 1 through 16.",
      );
    }
    if (
      !Number.isInteger(task.parameters.compression) ||
      task.parameters.compression < 0 ||
      task.parameters.compression > 100
    ) {
      throw new PipelineValidationError(
        "COMPRESSION_INVALID",
        "Compression must be an integer from 0 through 100.",
      );
    }
    if (
      task.parameters.customWidth !== undefined &&
      (!Number.isInteger(task.parameters.customWidth) ||
        task.parameters.customWidth < 1)
    ) {
      throw new PipelineValidationError(
        "CUSTOM_WIDTH_INVALID",
        "Custom width must be a positive integer.",
      );
    }
    if (
      task.parameters.tileSize !== undefined &&
      (!Number.isInteger(task.parameters.tileSize) ||
        task.parameters.tileSize < 0)
    ) {
      throw new PipelineValidationError(
        "TILE_SIZE_INVALID",
        "Tile size must be a non-negative integer.",
      );
    }

    const builtIn = this.manifest.models.find(({ id }) => id === task.modelId);
    if (builtIn) {
      if (!builtIn.capabilities.includes(task.capability)) {
        throw new PipelineValidationError(
          "MODEL_CAPABILITY_UNSUPPORTED",
          `${builtIn.displayName} does not support ${task.capability}.`,
        );
      }
      for (const extension of ["param", "bin"]) {
        if (
          !fs.existsSync(path.join(modelsPath, `${task.modelId}.${extension}`))
        ) {
          throw new PipelineValidationError(
            "BUNDLED_MODEL_INCOMPLETE",
            `Bundled model ${task.modelId} is missing its .${extension} file.`,
          );
        }
      }
    } else {
      requireCustomModelPair(task.customModelDirectory, task.modelId);
    }
  }

  async run(
    task: EnhancementTask,
    context: PipelineRunContext,
  ): Promise<string[]> {
    const builtIn = this.manifest.models.some(({ id }) => id === task.modelId);
    const runtimeModelsPath = builtIn
      ? modelsPath
      : decodePath(task.customModelDirectory as string);
    const outputPath =
      task.input.kind === "file"
        ? outputForFile(task)
        : outputForDirectory(task);

    if (
      task.input.kind === "file" &&
      fs.existsSync(outputPath) &&
      !task.parameters.overwrite
    ) {
      context.emit({
        status: "progress",
        progress: 100,
        stage: "existing-output",
        message: "Using the existing output because overwrite is disabled.",
      });
      return [outputPath];
    }

    if (task.input.kind === "directory") {
      fs.mkdirSync(outputPath, { recursive: true });
    }

    const passCount = task.parameters.passes;
    for (let pass = 1; pass <= passCount; pass += 1) {
      if (context.signal.aborted) throw new TaskCancelledError();
      const inputPath = pass === 1 ? decodePath(task.input.path) : outputPath;
      context.emit({
        status: "progress",
        progress: passCount === 2 && pass === 2 ? 50 : 0,
        stage: `pass-${pass}`,
        message: `Running enhancement pass ${pass} of ${passCount}.`,
      });
      await this.runProcess(
        buildNcnnArguments({
          inputPath,
          outputPath,
          modelsPath: runtimeModelsPath,
          modelId: task.modelId,
          parameters: task.parameters,
        }),
        pass,
        passCount,
        context,
      );
    }

    if (task.parameters.copyMetadata) {
      await this.copyTaskMetadata(task, outputPath, context);
    }

    showNotification(
      "Scaling Law",
      task.input.kind === "file"
        ? "Image enhancement completed."
        : "Batch enhancement completed.",
    );
    return [outputPath];
  }

  private async runProcess(
    args: string[],
    pass: number,
    passCount: number,
    context: PipelineRunContext,
  ): Promise<void> {
    logit("NCNN command:", [execPath, ...args]);
    await new Promise<void>((resolve, reject) => {
      const child = spawn(execPath, args, { detached: false });
      let errorTail = "";
      let settled = false;

      const finish = (callback: () => void) => {
        if (settled) return;
        settled = true;
        context.signal.removeEventListener("abort", onAbort);
        callback();
      };
      const onAbort = () => {
        child.kill();
        finish(() => reject(new TaskCancelledError()));
      };
      context.signal.addEventListener("abort", onAbort, { once: true });

      child.stderr.on("data", (chunk) => {
        const message = chunk.toString().trim();
        if (!message) return;
        errorTail = `${errorTail}\n${message}`.slice(-4000);
        const rawProgress = parseProgress(message);
        const progress =
          rawProgress === undefined
            ? undefined
            : ((pass - 1) * 100 + rawProgress) / passCount;
        context.emit({
          status: "progress",
          progress,
          stage: /resiz|convert/i.test(message) ? "finalizing" : `pass-${pass}`,
          message,
        });
      });
      child.on("error", (error) => finish(() => reject(error)));
      child.on("close", (code) => {
        if (context.signal.aborted) {
          finish(() => reject(new TaskCancelledError()));
        } else if (code === 0) {
          finish(resolve);
        } else {
          finish(() =>
            reject(
              new PipelineValidationError(
                "NCNN_PROCESS_FAILED",
                errorTail.trim() || `NCNN runtime exited with code ${code}.`,
              ),
            ),
          );
        }
      });
    });
  }

  private async copyTaskMetadata(
    task: EnhancementTask,
    outputPath: string,
    context: PipelineRunContext,
  ): Promise<void> {
    context.emit({
      status: "progress",
      progress: 100,
      stage: "metadata",
      message: "Copying image metadata.",
    });
    if (task.input.kind === "file") {
      await copyMetadata(task.input.path, outputPath);
      return;
    }

    const sourceFiles = fs.readdirSync(task.input.path);
    for (const sourceFile of sourceFiles) {
      const source = path.join(task.input.path, sourceFile);
      if (!fs.statSync(source).isFile()) continue;
      const target = path.join(
        outputPath,
        `${path.parse(sourceFile).name}.${task.parameters.format}`,
      );
      if (fs.existsSync(target)) await copyMetadata(source, target);
    }
  }
}
