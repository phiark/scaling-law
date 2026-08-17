import { translationAtom } from "@/atoms/translations-atom";
import {
  lensSizeAtom,
  enhancementStatsAtom,
  viewTypeAtom,
} from "@/atoms/user-settings-atom";
import { cn } from "@/lib/utils";
import { useAtom, useAtomValue } from "jotai";
import { EllipsisIcon, WrenchIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import useSystemInfo from "../hooks/use-system-info";

const formatDuration = (seconds: number): string => {
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds.toFixed(0)}s`;
  }
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

const MoreOptionsDrawer = ({
  zoomAmount,
  setZoomAmount,
  resetImagePaths,
}: {
  zoomAmount: string;
  setZoomAmount: (arg: any) => void;
  resetImagePaths: () => void;
}) => {
  const [openSidebar, setOpenSidebar] = useState(false);
  const [viewType, setViewType] = useAtom(viewTypeAtom);
  const [lensSize, setLensSize] = useAtom(lensSizeAtom);
  const t = useAtomValue(translationAtom);
  const stats = useAtomValue(enhancementStatsAtom);

  const { systemInfo } = useSystemInfo();
  console.log("🚀 => systemInfo:", systemInfo);

  useEffect(() => {
    if (!localStorage.getItem("zoomAmount")) {
      localStorage.setItem("zoomAmount", zoomAmount);
    } else {
      setZoomAmount(localStorage.getItem("zoomAmount"));
    }
  }, []);

  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
      }}
      className={`fixed right-0 top-0 z-50 h-screen w-[28rem] bg-base-100 text-base-content shadow-xl shadow-base-300 transition-all duration-500 ${
        openSidebar ? "right-0" : "-right-full translate-x-full"
      }`}
    >
      <div
        className={`group absolute right-[100%] top-1/2 z-50 flex cursor-pointer items-center gap-2 rounded-btn rounded-r-none bg-base-100 p-4 transition-all duration-500`}
        onClick={() => {
          setOpenSidebar(!openSidebar);
        }}
      >
        <EllipsisIcon
          className={cn(
            "animate text-xl text-base-content",
            openSidebar ? "rotate-90" : "rotate-0",
          )}
        />
      </div>

      <div className="flex h-full flex-col overflow-hidden p-5">
        <div className="flex flex-col gap-5">
          <button className="btn btn-primary" onClick={resetImagePaths}>
            {t("APP.MORE_OPTIONS_DRAWER.RESET_BUTTON_TITLE")}
          </button>

          <div className="flex flex-row items-center gap-2">
            <p className="text-sm font-medium">
              {t("APP.MORE_OPTIONS_DRAWER.LENS_VIEW_TITLE")}
            </p>
            <input
              type="checkbox"
              className="toggle"
              checked={viewType === "slider"}
              onChange={(e) => {
                setViewType(e.target.checked ? "slider" : "lens");
              }}
            />
            <p className="text-sm font-medium">
              {t("APP.MORE_OPTIONS_DRAWER.SLIDER_VIEW_TITLE")}
            </p>
          </div>

          {viewType !== "lens" && (
            <>
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">
                  {t("APP.MORE_OPTIONS_DRAWER.ZOOM_AMOUNT_TITLE")} ({zoomAmount}
                  %)
                </p>
                <input
                  type="range"
                  min="100"
                  max="1000"
                  step={10}
                  className="range range-md"
                  value={parseInt(zoomAmount)}
                  onChange={(e) => {
                    setZoomAmount(e.target.value);
                    localStorage.setItem("zoomAmount", e.target.value);
                  }}
                />
              </div>
            </>
          )}
        </div>

        <div className="mt-5 flex min-h-0 flex-1 flex-col gap-2">
          <p className="text-sm font-semibold uppercase text-base-content">
            Stats
          </p>

          <div className="stats stats-vertical overflow-y-auto">
            <div className="stat">
              <div className="stat-title">
                {t("APP.MORE_OPTIONS_DRAWER.TOTAL_ENHANCEMENTS")}
              </div>
              <div className="stat-value text-2xl text-base-content">
                {stats.totalEnhancements}
              </div>
            </div>

            <div className="stat">
              <div className="stat-title">
                {t("APP.MORE_OPTIONS_DRAWER.TOTAL_BATCH_ENHANCEMENTS")}
              </div>
              <div className="stat-value text-2xl text-base-content">
                {stats.batchEnhancements}
              </div>
            </div>

            <div className="stat">
              <div className="stat-title">
                {t("APP.MORE_OPTIONS_DRAWER.TOTAL_IMAGE_ENHANCEMENTS")}
              </div>
              <div className="stat-value text-2xl text-base-content">
                {stats.imageEnhancements}
              </div>
            </div>

            <div className="stat">
              <div className="stat-title">
                {t("APP.MORE_OPTIONS_DRAWER.TOTAL_TWO_PASS_ENHANCEMENTS")}
              </div>
              <div className="stat-value text-2xl text-base-content">
                {stats.twoPassEnhancements}
              </div>
            </div>

            <div className="stat">
              <div className="stat-title">
                {t("APP.MORE_OPTIONS_DRAWER.AVERAGE_ENHANCEMENT_TIME")}
              </div>
              <div className="stat-value text-2xl text-base-content">
                {formatDuration(stats.averageEnhancementTime / 1000)}
              </div>
            </div>

            <div className="stat">
              <div className="stat-title">
                {t("APP.MORE_OPTIONS_DRAWER.LAST_ENHANCEMENT_DURATION")}
              </div>
              <div className="stat-value text-2xl text-base-content">
                {formatDuration(stats.lastEnhancementDuration / 1000)}
              </div>
            </div>

            <div className="stat">
              <div className="stat-title">
                {t("APP.MORE_OPTIONS_DRAWER.LAST_USED_AT")}
              </div>
              <div className="stat-value text-2xl text-base-content">
                {new Date(stats.lastUsedAt).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoreOptionsDrawer;
