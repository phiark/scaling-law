import { ipcRenderer, contextBridge } from "electron";
import {
  getAppVersion,
  getDeviceSpecs,
  getPlatform,
} from "./utils/get-device-specs";
import { ELECTRON_COMMANDS } from "../common/electron-commands";
import { PIPELINE_IPC } from "../common/pipelines/ipc";

const sendChannels = new Set<string>([
  ELECTRON_COMMANDS.OPEN_FOLDER,
  ELECTRON_COMMANDS.PASTE_IMAGE,
]);
const receiveChannels = new Set<string>([
  ELECTRON_COMMANDS.LOG,
  ELECTRON_COMMANDS.OS,
  ELECTRON_COMMANDS.PASTE_IMAGE_SAVE_SUCCESS,
  ELECTRON_COMMANDS.PASTE_IMAGE_SAVE_ERROR,
  PIPELINE_IPC.TASK_EVENT,
]);
const invokeChannels = new Set<string>([
  ELECTRON_COMMANDS.SELECT_FILE,
  ELECTRON_COMMANDS.SELECT_FOLDER,
  ELECTRON_COMMANDS.SELECT_CUSTOM_MODEL_FOLDER,
  ELECTRON_COMMANDS.CHECK_FOR_UPDATES,
  ELECTRON_COMMANDS.DOWNLOAD_UPDATE,
  PIPELINE_IPC.LIST,
  PIPELINE_IPC.PROBE,
  PIPELINE_IPC.LIST_MODELS,
  PIPELINE_IPC.TASK_START,
  PIPELINE_IPC.TASK_CANCEL,
  "get-gpu-info",
  "get-app-version",
]);

const assertChannel = (channels: Set<string>, command: string) => {
  if (!channels.has(command))
    throw new Error(`IPC channel not allowed: ${command}`);
};

// 'ipcRenderer' will be available in index.js with the method 'window.electron'
contextBridge.exposeInMainWorld("electron", {
  send: (command: string, payload: any) => {
    assertChannel(sendChannels, command);
    ipcRenderer.send(command, payload);
  },
  on: (command: string, func: (...args: any) => any) => {
    assertChannel(receiveChannels, command);
    const listener = (event, args) => func(event, args);
    ipcRenderer.on(command, listener);
    return () => ipcRenderer.removeListener(command, listener);
  },
  off: (command: string, func: (...args: any) => any) => {
    assertChannel(receiveChannels, command);
    ipcRenderer.removeListener(command, func);
  },
  invoke: (command: string, payload?: any) => {
    assertChannel(invokeChannels, command);
    return ipcRenderer.invoke(command, payload);
  },
  platform: getPlatform(),
  getSystemInfo: async () => await getDeviceSpecs(),
  getAppVersion: async () => await getAppVersion(),
});
