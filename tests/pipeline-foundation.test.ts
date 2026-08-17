import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, describe, expect, it } from "vitest";
import { NCNN_MANIFEST } from "../common/pipelines/ncnn-manifest";
import {
  EnhancementTask,
  EnhancementTaskRequest,
  PipelineManifest,
  PipelineProbe,
  TaskEvent,
} from "../common/pipelines/types";
import {
  assertPipelineManifest,
  PipelineManifestError,
} from "../common/pipelines/validate-manifest";
import {
  findCustomModelPairs,
  requireCustomModelPair,
} from "../electron/pipelines/custom-models";
import { buildNcnnArguments } from "../electron/pipelines/ncnn-arguments";
import {
  PipelineAdapter,
  PipelineRunContext,
  PipelineValidationError,
} from "../electron/pipelines/pipeline-adapter";
import { PipelineRegistry } from "../electron/pipelines/pipeline-registry";
import {
  assertLoopbackServiceUrl,
  assertManagedReleaseUrl,
  verifySha256,
} from "../electron/pipelines/runtime-manager";
import { TaskManager } from "../electron/pipelines/task-manager";

const temporaryDirectories: string[] = [];
const temporaryDirectory = () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "scaling-law-test-"));
  temporaryDirectories.push(directory);
  return directory;
};

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

const request = (): EnhancementTaskRequest => ({
  pipelineId: NCNN_MANIFEST.id,
  capability: "upscale",
  modelId: NCNN_MANIFEST.models[0].id,
  input: { kind: "file", path: "/tmp/input.png" },
  outputDirectory: "/tmp",
  parameters: {
    scale: 4,
    format: "png",
    compression: 0,
    tta: false,
    passes: 1,
    overwrite: false,
    copyMetadata: false,
  },
});

class FakeAdapter implements PipelineAdapter {
  readonly manifest: PipelineManifest = NCNN_MANIFEST;

  constructor(
    private readonly behavior: (
      task: EnhancementTask,
      context: PipelineRunContext,
    ) => Promise<string[]> = async () => ["/tmp/output.png"],
  ) {}

  async probe(): Promise<PipelineProbe> {
    return {
      pipelineId: this.manifest.id,
      available: true,
      runtime: this.manifest.runtime.kind,
    };
  }

  async listModels() {
    return this.manifest.models;
  }

  async validate() {}

  async run(task: EnhancementTask, context: PipelineRunContext) {
    return await this.behavior(task, context);
  }
}

const runTask = async (
  adapter: PipelineAdapter,
  action?: (manager: TaskManager, taskId: string) => void,
): Promise<TaskEvent[]> => {
  const registry = new PipelineRegistry();
  registry.register(adapter);
  const events: TaskEvent[] = [];
  return await new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error("Task timed out.")),
      2000,
    );
    const manager = new TaskManager(registry, (event) => {
      events.push(event);
      if (["completed", "failed", "cancelled"].includes(event.status)) {
        clearTimeout(timeout);
        resolve(events);
      }
    });
    const taskId = manager.start(request());
    action?.(manager, taskId);
  });
};

describe("pipeline manifest and registry", () => {
  it("accepts the inherited NCNN manifest", () => {
    expect(() => assertPipelineManifest(NCNN_MANIFEST)).not.toThrow();
    expect(
      NCNN_MANIFEST.parameters.find(({ id }) => id === "scale")?.options,
    ).toHaveLength(16);
  });

  it("rejects invalid schema versions and duplicate registrations", () => {
    expect(() =>
      assertPipelineManifest({
        ...NCNN_MANIFEST,
        schemaVersion: 2 as 1,
      }),
    ).toThrow(PipelineManifestError);

    const registry = new PipelineRegistry();
    registry.register(new FakeAdapter());
    expect(() => registry.register(new FakeAdapter())).toThrow(
      "already registered",
    );
  });

  it("returns a stable error for an unknown pipeline", () => {
    const registry = new PipelineRegistry();
    expect(() => registry.get("missing")).toThrowError(
      expect.objectContaining({ code: "PIPELINE_NOT_FOUND" }),
    );
  });
});

describe("NCNN request mapping", () => {
  it("maps standard parameters without provider-specific renderer state", () => {
    expect(
      buildNcnnArguments({
        inputPath: "/input.png",
        outputPath: "/output.png",
        modelsPath: "/models",
        modelId: "example-x4",
        parameters: {
          ...request().parameters,
          scale: 2,
          gpuId: "1",
          compression: 6,
          tileSize: 128,
          tta: true,
        },
      }),
    ).toEqual([
      "-i",
      "/input.png",
      "-o",
      "/output.png",
      "-s",
      "2",
      "-m",
      "/models",
      "-n",
      "example-x4",
      "-g",
      "1",
      "-f",
      "png",
      "-c",
      "6",
      "-t",
      "128",
      "-x",
    ]);
  });
});

describe("custom model discovery", () => {
  it("returns only exact .param/.bin pairs in stable order", () => {
    const directory = temporaryDirectory();
    for (const file of [
      "z.param",
      "z.bin",
      "a.param",
      "a.bin",
      "lonely.param",
    ]) {
      fs.writeFileSync(path.join(directory, file), "test");
    }
    expect(findCustomModelPairs(directory).map(({ id }) => id)).toEqual([
      "a",
      "z",
    ]);
  });

  it("returns a stable error for incomplete pairs", () => {
    const directory = temporaryDirectory();
    fs.writeFileSync(path.join(directory, "partial.param"), "test");
    expect(() => requireCustomModelPair(directory, "partial")).toThrowError(
      expect.objectContaining({ code: "CUSTOM_MODEL_PAIR_INCOMPLETE" }),
    );
  });
});

describe("runtime trust boundary", () => {
  it("accepts loopback services and rejects LAN or remote services", () => {
    expect(assertLoopbackServiceUrl("http://127.0.0.1:8188").hostname).toBe(
      "127.0.0.1",
    );
    expect(() => assertLoopbackServiceUrl("http://192.168.1.5:8188")).toThrow(
      PipelineValidationError,
    );
    expect(() => assertLoopbackServiceUrl("https://example.com")).toThrowError(
      expect.objectContaining({ code: "NON_LOCAL_SERVICE_REJECTED" }),
    );
  });

  it("accepts only managed packages from this repository's Releases", () => {
    expect(() =>
      assertManagedReleaseUrl(
        "https://github.com/phiark/scaling-law/releases/download/v1/runtime.zip",
      ),
    ).not.toThrow();
    expect(() =>
      assertManagedReleaseUrl(
        "https://github.com/other/project/releases/download/v1/runtime.zip",
      ),
    ).toThrowError(
      expect.objectContaining({ code: "UNTRUSTED_RUNTIME_SOURCE" }),
    );
  });

  it("verifies SHA-256 before a managed runtime can be accepted", async () => {
    const directory = temporaryDirectory();
    const file = path.join(directory, "runtime");
    fs.writeFileSync(file, "scaling-law");
    await expect(
      verifySha256(
        file,
        "0d019c69ac3d27b73ffa86bfc8d14923f15f08cfa7b4819ff010b97b0f8d6315",
      ),
    ).resolves.toBeUndefined();
    await expect(verifySha256(file, "incorrect")).rejects.toMatchObject({
      code: "RUNTIME_CHECKSUM_MISMATCH",
    });
  });
});

describe("task lifecycle", () => {
  it("normalizes queued, running, progress, and completion events", async () => {
    const events = await runTask(
      new FakeAdapter(async (_task, context) => {
        context.emit({ status: "progress", progress: 40, stage: "inference" });
        return ["/tmp/output.png"];
      }),
    );
    expect(events.map(({ status }) => status)).toEqual([
      "queued",
      "running",
      "progress",
      "completed",
    ]);
    expect(events.at(-1)?.outputPaths).toEqual(["/tmp/output.png"]);
  });

  it("cancels an active adapter through AbortSignal", async () => {
    const events = await runTask(
      new FakeAdapter(
        async (_task, context) =>
          await new Promise((_resolve, reject) => {
            context.signal.addEventListener("abort", () =>
              reject(new Error("aborted")),
            );
          }),
      ),
      (manager) => setTimeout(() => expect(manager.cancelAll()).toBe(1), 0),
    );
    expect(events.at(-1)?.status).toBe("cancelled");
  });

  it("normalizes adapter failures with a stable error code", async () => {
    const events = await runTask(
      new FakeAdapter(async () => {
        throw new PipelineValidationError("MODEL_UNAVAILABLE", "Missing model");
      }),
    );
    expect(events.at(-1)).toMatchObject({
      status: "failed",
      error: { code: "MODEL_UNAVAILABLE", message: "Missing model" },
    });
  });
});
