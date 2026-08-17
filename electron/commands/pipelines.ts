import { ipcMain } from "electron";
import { PIPELINE_IPC } from "../../common/pipelines/ipc";
import {
  EnhancementTaskRequest,
  ModelListRequest,
} from "../../common/pipelines/types";
import { NcnnAdapter } from "../pipelines/ncnn-adapter";
import { PipelineRegistry } from "../pipelines/pipeline-registry";
import { TaskManager } from "../pipelines/task-manager";

export const registerPipelineCommands = (): void => {
  const registry = new PipelineRegistry();
  registry.register(new NcnnAdapter());
  const taskManagers = new Map<number, TaskManager>();
  const getTaskManager = (sender: Electron.WebContents): TaskManager => {
    const existing = taskManagers.get(sender.id);
    if (existing) return existing;
    const manager = new TaskManager(registry, (taskEvent) => {
      if (!sender.isDestroyed()) {
        sender.send(PIPELINE_IPC.TASK_EVENT, taskEvent);
      }
    });
    taskManagers.set(sender.id, manager);
    sender.once("destroyed", () => {
      manager.cancelAll();
      taskManagers.delete(sender.id);
    });
    return manager;
  };

  ipcMain.handle(PIPELINE_IPC.LIST, () => registry.list());
  ipcMain.handle(PIPELINE_IPC.PROBE, async (_event, pipelineId: string) =>
    registry.get(pipelineId).probe(),
  );
  ipcMain.handle(
    PIPELINE_IPC.LIST_MODELS,
    async (_event, request: ModelListRequest) =>
      registry.get(request.pipelineId).listModels(request.customModelDirectory),
  );
  ipcMain.handle(
    PIPELINE_IPC.TASK_START,
    (event, request: EnhancementTaskRequest) =>
      getTaskManager(event.sender).start(request),
  );
  ipcMain.handle(PIPELINE_IPC.TASK_CANCEL, (event, taskId: string) =>
    getTaskManager(event.sender).cancel(taskId),
  );
};
