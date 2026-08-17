import prepareNext from "electron-next";
import { autoUpdater } from "electron-updater";
import log from "electron-log";
import { app, ipcMain, protocol } from "electron";
import { ELECTRON_COMMANDS } from "../common/electron-commands";
import logit from "./utils/logit";
import openFolder from "./commands/open-folder";
import selectFolder from "./commands/select-folder";
import selectFile from "./commands/select-file";
import customModelsSelect from "./commands/custom-models-select";
import { createMainWindow } from "./main-window";
import { execPath, modelsPath } from "./utils/get-resource-paths";
import autoUpdate from "./commands/auto-update";
import pasteImage from "./commands/paste-image";
import path from "path";
import { registerPipelineCommands } from "./commands/pipelines";

// INITIALIZATION
log.initialize({ preload: true });
app.setName("Scaling Law");
app.setPath("userData", path.join(app.getPath("appData"), "Scaling Law"));
autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = false;

app.on("ready", async () => {
  await prepareNext("./renderer");

  app.whenReady().then(() => {
    protocol.registerFileProtocol("file", (request, callback) => {
      const pathname = decodeURI(request.url.replace("file:///", ""));
      callback(pathname);
    });
    logit("🚃 App Path: ", app.getAppPath());
  });

  createMainWindow();

  log.info("Scaling Law version:", app.getVersion(), "macOS");
  log.info("NCNN executable path:", execPath);
  log.info("Bundled models path:", modelsPath);
});

// Quit the app once all windows are closed
app.on("window-all-closed", () => {
  app.quit();
});

ipcMain.on(ELECTRON_COMMANDS.OPEN_FOLDER, openFolder);

ipcMain.handle(ELECTRON_COMMANDS.SELECT_FOLDER, selectFolder);

ipcMain.handle(ELECTRON_COMMANDS.SELECT_FILE, selectFile);

ipcMain.handle(
  ELECTRON_COMMANDS.SELECT_CUSTOM_MODEL_FOLDER,
  customModelsSelect,
);

ipcMain.on(ELECTRON_COMMANDS.PASTE_IMAGE, pasteImage);

registerPipelineCommands();

ipcMain.handle("get-gpu-info", async () => {
  try {
    return await app.getGPUInfo("complete");
  } catch (error) {
    console.error("Failed to get GPU info:", error);
    return null;
  }
});

ipcMain.handle("get-app-version", () => {
  return `${app.getVersion()} macOS`;
});

ipcMain.handle(ELECTRON_COMMANDS.CHECK_FOR_UPDATES, async () => {
  const result = await autoUpdater.checkForUpdates();
  if (!result) return { available: false };
  return {
    available: result.updateInfo.version !== app.getVersion(),
    version: result.updateInfo.version,
    releaseName: result.updateInfo.releaseName,
  };
});

ipcMain.handle(ELECTRON_COMMANDS.DOWNLOAD_UPDATE, async () => {
  const paths = await autoUpdater.downloadUpdate();
  return { downloaded: true, paths };
});

autoUpdater.on("update-downloaded", autoUpdate);
