"use client";

import { useEffect, useState } from "react";
import { ELECTRON_COMMANDS } from "@common/electron-commands";
import { PIPELINE_IPC } from "@common/pipelines/ipc";
import { TaskEvent } from "@common/pipelines/types";
import { useAtomValue, useSetAtom } from "jotai";
import {
  activeTaskIdAtom,
  latestTaskEventAtom,
} from "@/atoms/models-list-atom";
import {
  batchModeAtom,
  savedOutputPathAtom,
  progressAtom,
  rememberOutputFolderAtom,
  enhancementStatsAtom,
} from "@/atoms/user-settings-atom";
import useLogger from "@/components/hooks/use-logger";
import { useToast } from "@/components/ui/use-toast";
import ScalingLawLogo from "@/components/icons/scaling-law-logo-svg";
import { translationAtom } from "@/atoms/translations-atom";
import Sidebar from "@/components/sidebar";
import MainContent from "@/components/main-content";
import getDirectoryFromPath from "@common/get-directory-from-path";
import { ImageFormat, VALID_IMAGE_FORMATS } from "@/lib/valid-formats";
import { usePipelineCatalog } from "@/components/hooks/use-pipeline-catalog";
import { OnboardingDialog } from "@/components/main-content/onboarding-dialog";
import useSystemInfo from "@/components/hooks/use-system-info";

const looksLikeImagePath = (value: string) =>
  /\.(png|jpe?g|webp)$/i.test(value);

const Home = () => {
  const t = useAtomValue(translationAtom);
  const logit = useLogger();
  const { toast } = useToast();
  const { systemInfo } = useSystemInfo();
  usePipelineCatalog();

  const [isLoading, setIsLoading] = useState(true);
  const [imagePath, setImagePath] = useState("");
  const [enhancedImagePath, setEnhancedImagePath] = useState("");
  const [dimensions, setDimensions] = useState<{
    width: number | null;
    height: number | null;
  }>({ width: null, height: null });
  const [batchFolderPath, setBatchFolderPath] = useState("");
  const [enhancedBatchFolderPath, setEnhancedBatchFolderPath] = useState("");
  const setOutputPath = useSetAtom(savedOutputPathAtom);
  const rememberOutputFolder = useAtomValue(rememberOutputFolderAtom);
  const batchMode = useAtomValue(batchModeAtom);
  const setProgress = useSetAtom(progressAtom);
  const setActiveTaskId = useSetAtom(activeTaskIdAtom);
  const setLatestTaskEvent = useSetAtom(latestTaskEventAtom);
  const setStats = useSetAtom(enhancementStatsAtom);

  const resetImagePaths = () => {
    setDimensions({ width: null, height: null });
    setProgress("");
    setImagePath("");
    setEnhancedImagePath("");
    setBatchFolderPath("");
    setEnhancedBatchFolderPath("");
  };

  const validateImagePath = (value: string) => {
    const extension = value.split(".").pop()?.toLowerCase() as ImageFormat;
    if (!value || !VALID_IMAGE_FORMATS.includes(extension)) {
      toast({
        title: t("ERRORS.INVALID_IMAGE_ERROR.TITLE"),
        description: t("ERRORS.INVALID_IMAGE_ERROR.DESCRIPTION"),
      });
      resetImagePaths();
    }
  };

  const selectImageHandler = async () => {
    resetImagePaths();
    const selected = (await window.electron.invoke(
      ELECTRON_COMMANDS.SELECT_FILE,
    )) as string | null;
    if (selected === null) return;
    setImagePath(selected);
    if (!rememberOutputFolder) {
      setOutputPath(getDirectoryFromPath(selected));
    }
    validateImagePath(selected);
  };

  const selectFolderHandler = async () => {
    resetImagePaths();
    const selected = (await window.electron.invoke(
      ELECTRON_COMMANDS.SELECT_FOLDER,
    )) as string | null;
    if (selected === null) {
      if (!rememberOutputFolder) setOutputPath("");
      return;
    }
    setBatchFolderPath(selected);
    if (!rememberOutputFolder) setOutputPath(selected);
  };

  useEffect(() => {
    const unsubscribeLog = window.electron.on(
      ELECTRON_COMMANDS.LOG,
      (_event, data: string) => logit("Backend:", data),
    );
    const unsubscribeTasks = window.electron.on(
      PIPELINE_IPC.TASK_EVENT,
      (_event, taskEvent: TaskEvent) => {
        setLatestTaskEvent(taskEvent);
        logit("Task event:", JSON.stringify(taskEvent));

        if (["queued", "running", "progress"].includes(taskEvent.status)) {
          setActiveTaskId(taskEvent.taskId);
          const numeric =
            taskEvent.progress === undefined
              ? ""
              : ` ${Math.round(taskEvent.progress)}%`;
          setProgress(`${taskEvent.stage ?? taskEvent.status}${numeric}`);
          return;
        }

        setProgress("");
        setActiveTaskId(null);

        if (taskEvent.status === "completed") {
          const output = taskEvent.outputPaths?.[0] ?? "";
          if (looksLikeImagePath(output)) setEnhancedImagePath(output);
          else setEnhancedBatchFolderPath(output);
          setStats((previous) => {
            const duration = Date.now() - previous.lastUsedAt;
            const completedBefore = Math.max(previous.totalEnhancements - 1, 0);
            return {
              ...previous,
              lastEnhancementDuration: duration,
              averageEnhancementTime:
                (previous.averageEnhancementTime * completedBefore + duration) /
                Math.max(previous.totalEnhancements, 1),
            };
          });
        } else if (taskEvent.status === "failed") {
          toast({
            title: t("ERRORS.GENERIC_ERROR.TITLE"),
            description: taskEvent.error?.message ?? "Enhancement failed.",
          });
        } else if (taskEvent.status === "cancelled") {
          toast({ title: "Task cancelled" });
        }
      },
    );
    return () => {
      unsubscribeLog?.();
      unsubscribeTasks?.();
    };
  }, [t]);

  useEffect(() => setIsLoading(false), []);
  useEffect(() => {
    if (systemInfo) logit("System info:", JSON.stringify(systemInfo));
  }, [systemInfo]);

  if (isLoading) {
    return (
      <ScalingLawLogo className="absolute left-1/2 top-1/2 w-36 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
    );
  }

  return (
    <div className="flex h-screen w-screen flex-row overflow-hidden bg-base-300">
      <Sidebar
        imagePath={imagePath}
        dimensions={dimensions}
        setEnhancedImagePath={setEnhancedImagePath}
        batchFolderPath={batchFolderPath}
        setEnhancedBatchFolderPath={setEnhancedBatchFolderPath}
        selectImageHandler={selectImageHandler}
        selectFolderHandler={selectFolderHandler}
      />
      <MainContent
        imagePath={imagePath}
        resetImagePaths={resetImagePaths}
        enhancedBatchFolderPath={enhancedBatchFolderPath}
        setImagePath={setImagePath}
        validateImagePath={validateImagePath}
        selectFolderHandler={selectFolderHandler}
        selectImageHandler={selectImageHandler}
        batchFolderPath={batchFolderPath}
        enhancedImagePath={enhancedImagePath}
        setDimensions={setDimensions}
      />
      <OnboardingDialog />
    </div>
  );
};

export default Home;
