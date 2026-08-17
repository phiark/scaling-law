import { randomUUID } from "crypto";
import {
  EnhancementTask,
  EnhancementTaskRequest,
  TaskEvent,
} from "../../common/pipelines/types";
import {
  PipelineValidationError,
  TaskCancelledError,
} from "./pipeline-adapter";
import { PipelineRegistry } from "./pipeline-registry";

type ActiveTask = {
  task: EnhancementTask;
  controller: AbortController;
};

export class TaskManager {
  private readonly active = new Map<string, ActiveTask>();

  constructor(
    private readonly registry: PipelineRegistry,
    private readonly emit: (event: TaskEvent) => void,
  ) {}

  start(request: EnhancementTaskRequest): string {
    const task: EnhancementTask = {
      ...request,
      taskId: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const controller = new AbortController();
    this.active.set(task.taskId, { task, controller });
    this.send(task.taskId, { status: "queued", stage: "queued" });
    void this.execute(task, controller);
    return task.taskId;
  }

  cancel(taskId: string): boolean {
    const active = this.active.get(taskId);
    if (!active) return false;
    active.controller.abort();
    return true;
  }

  cancelAll(): number {
    const count = this.active.size;
    for (const { controller } of this.active.values()) controller.abort();
    return count;
  }

  private async execute(
    task: EnhancementTask,
    controller: AbortController,
  ): Promise<void> {
    try {
      const adapter = this.registry.get(task.pipelineId);
      await adapter.validate(task);
      if (controller.signal.aborted) throw new TaskCancelledError();
      this.send(task.taskId, { status: "running", stage: "starting" });
      const outputPaths = await adapter.run(task, {
        signal: controller.signal,
        emit: (event) => this.send(task.taskId, event),
      });
      if (controller.signal.aborted) throw new TaskCancelledError();
      this.send(task.taskId, {
        status: "completed",
        progress: 100,
        stage: "completed",
        outputPaths,
      });
    } catch (error) {
      if (controller.signal.aborted || error instanceof TaskCancelledError) {
        this.send(task.taskId, { status: "cancelled", stage: "cancelled" });
      } else {
        const code =
          error instanceof PipelineValidationError
            ? error.code
            : "PIPELINE_EXECUTION_FAILED";
        this.send(task.taskId, {
          status: "failed",
          stage: "failed",
          error: {
            code,
            message: error instanceof Error ? error.message : String(error),
          },
        });
      }
    } finally {
      this.active.delete(task.taskId);
    }
  }

  private send(
    taskId: string,
    event: Omit<TaskEvent, "taskId" | "timestamp">,
  ): void {
    this.emit({ taskId, timestamp: new Date().toISOString(), ...event });
  }
}
