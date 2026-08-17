import { dialog } from "electron";
import {
  savedCustomModelsPath,
  setSavedCustomModelsPath,
} from "../utils/config-variables";
import logit from "../utils/logit";
import { findCustomModelPairs } from "../pipelines/custom-models";

const customModelsSelect = async (event, message) => {
  const { canceled, filePaths: folderPaths } = await dialog.showOpenDialog({
    properties: ["openDirectory"],
    title: "Select Custom Models Folder",
    defaultPath: savedCustomModelsPath,
    message: "Select a folder containing matching .param and .bin files",
  });

  if (canceled) {
    logit("🚫 Select Custom Models Folder Operation Cancelled");
    return null;
  } else {
    setSavedCustomModelsPath(folderPaths[0]);
    const pairs = findCustomModelPairs(folderPaths[0]);
    if (pairs.length === 0) {
      dialog.showMessageBoxSync({
        type: "warning",
        title: "No complete models found",
        message: "This folder has no matching .param and .bin model pairs.",
        buttons: ["OK"],
      });
    }
    logit("📁 Custom Folder Path: ", savedCustomModelsPath);
    return savedCustomModelsPath;
  }
};

export default customModelsSelect;
