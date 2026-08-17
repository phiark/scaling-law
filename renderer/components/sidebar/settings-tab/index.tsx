import SelectTheme from "./select-theme";
import { SaveOutputFolderToggle } from "./save-output-folder-toggle";
import { InputGpuId } from "./input-gpu-id";
import { CustomModelsFolderSelect } from "./select-custom-models-folder";
import { LogArea } from "./log-area";
import { SelectImageScale } from "./select-image-scale";
import { SelectImageFormat } from "./select-image-format";
import React, { useState } from "react";
import { useAtom, useAtomValue } from "jotai";
import {
  customModelsPathAtom,
  scaleAtom,
  selectedPipelineIdAtom,
} from "@/atoms/user-settings-atom";
import { pipelineManifestsAtom } from "@/atoms/models-list-atom";
import { InputCompression } from "./input-compression";
import OverwriteToggle from "./overwrite-toggle";
import { ResetSettingsButton } from "./reset-settings-button";
import TurnOffNotificationsToggle from "./turn-off-notifications-toggle";
import { cn } from "@/lib/utils";
import { InputCustomResolution } from "./input-custom-resolution";
import { InputTileSize } from "./input-tile-size";
import LanguageSwitcher from "./language-switcher";
import { translationAtom } from "@/atoms/translations-atom";
import { ImageFormat } from "@/lib/valid-formats";
import UpdateCheck from "./update-check";
import TTAModeToggle from "./tta-mode-toggle";
import SystemInfo from "./system-info";
import CopyMetadataToggle from "./copy-metadata-toggle";
import CreditsDialog from "./credits-dialog";

interface SettingsTabProps {
  batchMode: boolean;
  saveImageAs: ImageFormat;
  setSaveImageAs: React.Dispatch<React.SetStateAction<ImageFormat>>;
  compression: number;
  setCompression: React.Dispatch<React.SetStateAction<number>>;
  gpuId: string;
  setGpuId: React.Dispatch<React.SetStateAction<string>>;
  logData: string[];
}

function SettingsTab({
  batchMode,
  compression,
  setCompression,
  gpuId,
  setGpuId,
  saveImageAs,
  setSaveImageAs,
  logData,
}: SettingsTabProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [customModelsPath, setCustomModelsPath] = useAtom(customModelsPathAtom);
  const [scale, setScale] = useAtom(scaleAtom);
  const [enableScrollbar, setEnableScrollbar] = useState(true);
  const [timeoutId, setTimeoutId] = useState<ReturnType<
    typeof setTimeout
  > | null>(null);
  const t = useAtomValue(translationAtom);
  const selectedPipelineId = useAtomValue(selectedPipelineIdAtom);
  const manifests = useAtomValue(pipelineManifestsAtom);
  const manifest = manifests.find(({ id }) => id === selectedPipelineId);
  const supportsParameter = (id: string) =>
    manifest?.parameters.some((parameter) => parameter.id === id) ?? false;

  const copyLogs = () => {
    void navigator.clipboard.writeText(logData.join("\n"));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };
  const pauseScrolling = () => {
    if (timeoutId !== null) clearTimeout(timeoutId);
    setTimeoutId(setTimeout(() => setEnableScrollbar(false), 1000));
  };
  const resumeScrolling = () => {
    if (timeoutId !== null) clearTimeout(timeoutId);
    setEnableScrollbar(true);
  };

  return (
    <div
      className={cn(
        "animate-step-in animate z-50 flex h-screen flex-col gap-7 overflow-y-auto overflow-x-hidden p-5",
        enableScrollbar ? "" : "hide-scrollbar",
      )}
      onScroll={() => enableScrollbar && pauseScrolling()}
      onWheel={resumeScrolling}
    >
      <div className="flex flex-col gap-2 text-sm font-medium uppercase">
        <p>{t("SETTINGS.SUPPORT.TITLE")}</p>
        <a
          className="btn btn-primary"
          href="https://github.com/phiark/scaling-law/tree/main/docs"
          target="_blank"
        >
          {t("SETTINGS.SUPPORT.DOCS_BUTTON_TITLE")}
        </a>
        <a
          className="btn btn-primary"
          href="https://github.com/phiark/scaling-law/issues/new/choose"
          target="_blank"
        >
          Report an issue
        </a>
        <CreditsDialog />
      </div>

      {manifest && (
        <div className="rounded-btn border border-base-content/10 p-3 text-sm">
          <p className="font-semibold">
            Active pipeline: {manifest.displayName}
          </p>
          <p className="text-xs text-base-content/70">
            Settings below are generated from manifest schema v
            {manifest.schemaVersion}.
          </p>
        </div>
      )}

      <LogArea
        copyOnClickHandler={copyLogs}
        isCopied={isCopied}
        logData={logData}
      />
      <SelectTheme />
      <LanguageSwitcher />
      <SelectImageFormat
        batchMode={batchMode}
        saveImageAs={saveImageAs}
        setExportType={setSaveImageAs}
      />
      <CopyMetadataToggle
        saveImageAs={saveImageAs}
        setExportType={setSaveImageAs}
      />
      {supportsParameter("scale") && (
        <SelectImageScale scale={scale} setScale={setScale} />
      )}
      {supportsParameter("customWidth") && <InputCustomResolution />}
      <InputCompression
        compression={compression}
        handleCompressionChange={(event) =>
          setCompression(Number(event.target.value))
        }
      />
      <SaveOutputFolderToggle />
      <OverwriteToggle />
      <TurnOffNotificationsToggle />
      <InputGpuId
        gpuId={gpuId}
        handleGpuIdChange={(event) => setGpuId(event.target.value)}
      />
      {supportsParameter("tileSize") && <InputTileSize />}
      <CustomModelsFolderSelect
        customModelsPath={customModelsPath}
        setCustomModelsPath={setCustomModelsPath}
      />
      {supportsParameter("tta") && <TTAModeToggle />}
      <UpdateCheck />
      <ResetSettingsButton />
      <SystemInfo />
    </div>
  );
}

export default SettingsTab;
