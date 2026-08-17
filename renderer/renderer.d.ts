import { IpcRenderer } from "electron";

export interface IElectronAPI {
  on: (command: string, func: (...args: any[]) => void) => () => void;
  off: (command: string, func: (...args: any[]) => void) => void;
  send: <T>(command: string, payload?: T) => void;
  invoke: <T = unknown>(command: string, payload?: unknown) => Promise<T>;
  platform: "mac";
  getSystemInfo: () => Promise<{
    platform: string | undefined;
    release: string;
    arch: string | undefined;
    model: string;
    cpuCount: number;
    gpu: Record<string, any>;
  }>;
  getAppVersion: () => Promise<string>;
}

declare global {
  interface Window {
    electron: IElectronAPI;
  }
}
