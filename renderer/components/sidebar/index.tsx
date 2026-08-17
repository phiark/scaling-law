"use client";

import { useState } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import {
  batchModeAtom,
  compressionAtom,
  savedOutputPathAtom,
  overwriteAtom,
  progressAtom,
  scaleAtom,
  customWidthAtom,
  useCustomWidthAtom,
  tileSizeAtom,
  showSidebarAtom,
  selectedModelIdAtom,
  selectedPipelineIdAtom,
  selectedCapabilityAtom,
  twoPassAtom,
  gpuIdAtom,
  saveImageAsAtom,
  enhancementStatsAtom,
  ttaModeAtom,
  copyMetadataAtom,
  customModelsPathAtom,
} from "../../atoms/user-settings-atom";
import {
  activeTaskIdAtom,
  pipelineManifestsAtom,
} from "@/atoms/models-list-atom";
import useLogger from "../hooks/use-logger";
import { EnhancementTaskRequest } from "@common/pipelines/types";
import { PIPELINE_IPC } from "@common/pipelines/ipc";
import { useToast } from "@/components/ui/use-toast";
import EnhancementSteps from "./enhance-tab/enhancement-steps";
import SettingsTab from "./settings-tab";
import Footer from "../footer";
import Tabs from "../tabs";
import Header from "../header";
import { ChevronLeftIcon } from "lucide-react";
import { logAtom } from "@/atoms/log-atom";
import useAppVersion from "../hooks/use-app-version";
import useTranslation from "../hooks/use-translation";
import ProductLogo from "./product-logo";
import SidebarToggleButton from "./sidebar-button";

type SidebarProps = {
  setEnhancedImagePath: React.Dispatch<React.SetStateAction<string>>;
  batchFolderPath: string;
  setEnhancedBatchFolderPath: React.Dispatch<React.SetStateAction<string>>;
  dimensions: { width: number | null; height: number | null };
  imagePath: string;
  selectImageHandler: () => Promise<void>;
  selectFolderHandler: () => Promise<void>;
};

const Sidebar = ({
  setEnhancedImagePath,
  batchFolderPath,
  setEnhancedBatchFolderPath,
  dimensions,
  imagePath,
  selectImageHandler,
  selectFolderHandler,
}: SidebarProps) => {
  const t = useTranslation();
  const logit = useLogger();
  const { toast } = useToast();
  const version = useAppVersion();

  const selectedPipelineId = useAtomValue(selectedPipelineIdAtom);
  const selectedCapability = useAtomValue(selectedCapabilityAtom);
  const selectedModelId = useAtomValue(selectedModelIdAtom);
  const [twoPass, setTwoPass] = useAtom(twoPassAtom);
  const [gpuId, setGpuId] = useAtom(gpuIdAtom);
  const [saveImageAs, setSaveImageAs] = useAtom(saveImageAsAtom);
  const [selectedTab, setSelectedTab] = useState(0);
  const overwrite = useAtomValue(overwriteAtom);
  const outputPath = useAtomValue(savedOutputPathAtom);
  const [compression, setCompression] = useAtom(compressionAtom);
  const setProgress = useSetAtom(progressAtom);
  const [batchMode, setBatchMode] = useAtom(batchModeAtom);
  const logData = useAtomValue(logAtom);
  const scale = useAtomValue(scaleAtom);
  const customWidth = useAtomValue(customWidthAtom);
  const useCustomWidth = useAtomValue(useCustomWidthAtom);
  const tileSize = useAtomValue(tileSizeAtom);
  const [showSidebar, setShowSidebar] = useAtom(showSidebarAtom);
  const setStats = useSetAtom(enhancementStatsAtom);
  const ttaMode = useAtomValue(ttaModeAtom);
  const copyMetadata = useAtomValue(copyMetadataAtom);
  const customModelDirectory = useAtomValue(customModelsPathAtom);
  const setActiveTaskId = useSetAtom(activeTaskIdAtom);
  const manifests = useAtomValue(pipelineManifestsAtom);
  const manifest = manifests.find(({ id }) => id === selectedPipelineId);
  const supportsPasses =
    manifest?.parameters.some(({ id }) => id === "passes") ?? false;

  const startEnhancement = async () => {
    const inputPath = batchMode ? batchFolderPath : imagePath;
    if (!inputPath || !outputPath) {
      toast({
        title: t("ERRORS.NO_IMAGE_ERROR.TITLE"),
        description: t("ERRORS.NO_IMAGE_ERROR.DESCRIPTION"),
      });
      return;
    }

    setEnhancedImagePath("");
    setEnhancedBatchFolderPath("");
    setProgress(t("APP.PROGRESS.WAIT_TITLE"));

    const request: EnhancementTaskRequest = {
      pipelineId: selectedPipelineId,
      capability: selectedCapability,
      modelId: selectedModelId,
      input: {
        kind: batchMode ? "directory" : "file",
        path: inputPath,
      },
      outputDirectory: outputPath,
      customModelDirectory: customModelDirectory || undefined,
      parameters: {
        scale: Number(scale),
        customWidth:
          useCustomWidth && customWidth > 0 ? customWidth : undefined,
        gpuId: gpuId || undefined,
        format: saveImageAs,
        compression,
        tileSize: tileSize || undefined,
        tta: ttaMode,
        passes: supportsPasses && !batchMode && twoPass ? 2 : 1,
        overwrite,
        copyMetadata,
      },
    };

    try {
      const taskId = (await window.electron.invoke(
        PIPELINE_IPC.TASK_START,
        request,
      )) as string;
      setActiveTaskId(taskId);
      setStats((previous) => ({
        ...previous,
        totalEnhancements: previous.totalEnhancements + 1,
        twoPassEnhancements:
          previous.twoPassEnhancements +
          (request.parameters.passes === 2 ? 1 : 0),
        batchEnhancements: previous.batchEnhancements + (batchMode ? 1 : 0),
        imageEnhancements: previous.imageEnhancements + (batchMode ? 0 : 1),
        lastUsedAt: Date.now(),
      }));
      logit("Enhancement task started:", taskId, request.pipelineId);
    } catch (error) {
      setProgress("");
      toast({
        title: t("ERRORS.GENERIC_ERROR.TITLE"),
        description: String(error),
      });
    }
  };

  return (
    <>
      {!showSidebar && <ProductLogo />}
      <SidebarToggleButton
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
      />
      <div
        className={`relative flex h-screen min-w-[350px] max-w-[350px] flex-col bg-base-100 ${showSidebar ? "" : "hidden"}`}
      >
        <button
          className="absolute -right-0 top-1/2 z-50 -translate-y-1/2 translate-x-1/2 rounded-full bg-base-100 p-4"
          onClick={() => setShowSidebar((previous) => !previous)}
        >
          <ChevronLeftIcon />
        </button>
        <div className="mac-titlebar pt-8" />
        <Header version={version} />
        <Tabs selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
        {selectedTab === 0 && (
          <EnhancementSteps
            selectImageHandler={selectImageHandler}
            selectFolderHandler={selectFolderHandler}
            startEnhancement={startEnhancement}
            batchMode={batchMode}
            setBatchMode={setBatchMode}
            imagePath={imagePath}
            twoPass={twoPass}
            setTwoPass={setTwoPass}
            dimensions={dimensions}
            setGpuId={setGpuId}
            setSaveImageAs={setSaveImageAs}
          />
        )}
        {selectedTab === 1 && (
          <SettingsTab
            batchMode={batchMode}
            compression={compression}
            setCompression={setCompression}
            gpuId={gpuId}
            setGpuId={setGpuId}
            saveImageAs={saveImageAs}
            setSaveImageAs={setSaveImageAs}
            logData={logData}
          />
        )}
        <Footer />
      </div>
    </>
  );
};

export default Sidebar;
