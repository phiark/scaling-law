const ELECTRON_COMMANDS = {
  SELECT_FILE: "dialog:select-file",
  SELECT_FOLDER: "dialog:select-folder",
  SELECT_CUSTOM_MODEL_FOLDER: "dialog:select-custom-model-folder",
  OPEN_FOLDER: "shell:open-folder",
  LOG: "app:log",
  OS: "app:platform",
  PASTE_IMAGE: "clipboard:save-image",
  PASTE_IMAGE_SAVE_SUCCESS: "clipboard:image-saved",
  PASTE_IMAGE_SAVE_ERROR: "clipboard:image-save-failed",
  CHECK_FOR_UPDATES: "updates:check",
  DOWNLOAD_UPDATE: "updates:download",
} as const;

export { ELECTRON_COMMANDS };
