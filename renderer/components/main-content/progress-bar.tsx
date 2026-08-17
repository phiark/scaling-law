import React from "react";
import ScalingLawLogo from "@/components/icons/scaling-law-logo-svg";
import { useAtomValue } from "jotai";
import {
  activeTaskIdAtom,
  latestTaskEventAtom,
} from "@/atoms/models-list-atom";
import { PIPELINE_IPC } from "@common/pipelines/ipc";

function ProgressBar({
  progress,
  batchMode,
}: {
  progress: string;
  batchMode: boolean;
  resetImagePaths: () => void;
}) {
  const taskId = useAtomValue(activeTaskIdAtom);
  const latestEvent = useAtomValue(latestTaskEventAtom);

  const cancel = async () => {
    if (taskId) await window.electron.invoke(PIPELINE_IPC.TASK_CANCEL, taskId);
  };

  return (
    <div className="absolute z-50 flex h-full w-full flex-col items-center justify-center bg-base-300/50 backdrop-blur-lg">
      <div className="flex max-w-md flex-col items-center gap-2 rounded-btn bg-base-100/70 p-5 text-center backdrop-blur-lg">
        <ScalingLawLogo className="spinner h-12 w-12" />
        <p className="font-bold">
          {batchMode ? "Batch enhancement" : "Image enhancement"}
        </p>
        <p className="text-sm">{progress}</p>
        {latestEvent?.message && (
          <p className="line-clamp-3 text-xs text-base-content/60">
            {latestEvent.message}
          </p>
        )}
        <button
          onClick={cancel}
          disabled={!taskId}
          className="btn btn-outline mt-2"
        >
          Cancel task
        </button>
      </div>
    </div>
  );
}

export default ProgressBar;
