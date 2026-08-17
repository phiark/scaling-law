import { PipelineManifest } from "../../common/pipelines/types";
import { assertPipelineManifest } from "../../common/pipelines/validate-manifest";
import { PipelineAdapter, PipelineValidationError } from "./pipeline-adapter";
import { RuntimeManager } from "./runtime-manager";

export class PipelineRegistry {
  private readonly adapters = new Map<string, PipelineAdapter>();
  private readonly runtimeManager = new RuntimeManager();

  register(adapter: PipelineAdapter): void {
    assertPipelineManifest(adapter.manifest);
    this.runtimeManager.validateConfiguration(adapter.manifest.runtime);
    if (this.adapters.has(adapter.manifest.id)) {
      throw new Error(`Pipeline ${adapter.manifest.id} is already registered.`);
    }
    this.adapters.set(adapter.manifest.id, adapter);
  }

  list(): PipelineManifest[] {
    return [...this.adapters.values()].map(({ manifest }) => manifest);
  }

  get(id: string): PipelineAdapter {
    const adapter = this.adapters.get(id);
    if (!adapter) {
      throw new PipelineValidationError(
        "PIPELINE_NOT_FOUND",
        `Pipeline ${id} is not registered.`,
      );
    }
    return adapter;
  }
}
