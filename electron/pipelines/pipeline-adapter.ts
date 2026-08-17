import {
  EnhancementTask,
  PipelineManifest,
  PipelineModel,
  PipelineProbe,
  TaskEvent,
} from "../../common/pipelines/types";

export type PipelineRunContext = {
  signal: AbortSignal;
  emit: (event: Omit<TaskEvent, "taskId" | "timestamp">) => void;
};

export interface PipelineAdapter {
  readonly manifest: PipelineManifest;
  probe(): Promise<PipelineProbe>;
  listModels(customModelDirectory?: string): Promise<PipelineModel[]>;
  validate(task: EnhancementTask): Promise<void>;
  run(task: EnhancementTask, context: PipelineRunContext): Promise<string[]>;
}

export class PipelineValidationError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "PipelineValidationError";
    this.code = code;
  }
}

export class TaskCancelledError extends Error {
  constructor() {
    super("The enhancement task was cancelled.");
    this.name = "TaskCancelledError";
  }
}
