import { useEffect } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { PIPELINE_IPC } from "@common/pipelines/ipc";
import { PipelineManifest, PipelineModel } from "@common/pipelines/types";
import {
  pipelineManifestsAtom,
  pipelineModelsAtom,
} from "@/atoms/models-list-atom";
import {
  customModelsPathAtom,
  selectedCapabilityAtom,
  selectedModelIdAtom,
  selectedPipelineIdAtom,
} from "@/atoms/user-settings-atom";
import useLogger from "./use-logger";

export const usePipelineCatalog = () => {
  const logit = useLogger();
  const customModelDirectory = useAtomValue(customModelsPathAtom);
  const selectedPipelineId = useAtomValue(selectedPipelineIdAtom);
  const selectedCapability = useAtomValue(selectedCapabilityAtom);
  const selectedModelId = useAtomValue(selectedModelIdAtom);
  const setManifests = useSetAtom(pipelineManifestsAtom);
  const setModels = useSetAtom(pipelineModelsAtom);
  const setSelectedPipelineId = useSetAtom(selectedPipelineIdAtom);
  const setSelectedCapability = useSetAtom(selectedCapabilityAtom);
  const setSelectedModelId = useSetAtom(selectedModelIdAtom);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const manifests = (await window.electron.invoke(
          PIPELINE_IPC.LIST,
        )) as PipelineManifest[];
        const activeManifest =
          manifests.find(({ id }) => id === selectedPipelineId) ?? manifests[0];
        if (!activeManifest) {
          if (active) {
            setManifests([]);
            setModels([]);
          }
          return;
        }
        const activeCapability = activeManifest.capabilities.includes(
          selectedCapability,
        )
          ? selectedCapability
          : activeManifest.capabilities[0];
        const models = (await window.electron.invoke(PIPELINE_IPC.LIST_MODELS, {
          pipelineId: activeManifest.id,
          customModelDirectory: customModelDirectory || undefined,
        })) as PipelineModel[];
        if (!active) return;
        setManifests(manifests);
        setModels(models);
        if (activeManifest.id !== selectedPipelineId) {
          setSelectedPipelineId(activeManifest.id);
        }
        if (activeCapability !== selectedCapability) {
          setSelectedCapability(activeCapability);
        }
        const selectedModel = models.find(
          ({ id, capabilities }) =>
            id === selectedModelId && capabilities.includes(activeCapability),
        );
        if (!selectedModel) {
          const fallback = models.find(({ capabilities }) =>
            capabilities.includes(activeCapability),
          );
          if (fallback) setSelectedModelId(fallback.id);
        }
        logit("Pipeline catalog loaded:", activeManifest.id, models.length);
      } catch (error) {
        logit("Pipeline catalog failed:", String(error));
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [
    customModelDirectory,
    selectedCapability,
    selectedModelId,
    selectedPipelineId,
  ]);
};
