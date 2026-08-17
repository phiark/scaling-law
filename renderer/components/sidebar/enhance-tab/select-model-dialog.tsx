"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Maximize2, SwatchBookIcon, X } from "lucide-react";
import { useAtom, useAtomValue } from "jotai";
import {
  selectedCapabilityAtom,
  selectedModelIdAtom,
  selectedPipelineIdAtom,
} from "@/atoms/user-settings-atom";
import {
  pipelineManifestsAtom,
  pipelineModelsAtom,
} from "@/atoms/models-list-atom";
import { EnhancementCapability } from "@common/pipelines/types";

const CAPABILITY_LABELS: Record<EnhancementCapability, string> = {
  upscale: "Upscale",
  restore: "Restore",
  denoise: "Denoise",
  deblur: "Deblur",
  colorize: "Colorize",
};

const SelectModelDialog = () => {
  const [selectedPipelineId, setSelectedPipelineId] = useAtom(
    selectedPipelineIdAtom,
  );
  const [selectedCapability, setSelectedCapability] = useAtom(
    selectedCapabilityAtom,
  );
  const [selectedModelId, setSelectedModelId] = useAtom(selectedModelIdAtom);
  const manifests = useAtomValue(pipelineManifestsAtom);
  const models = useAtomValue(pipelineModelsAtom);
  const [open, setOpen] = useState(false);
  const [zoomedModelId, setZoomedModelId] = useState<string | null>(null);

  const manifest =
    manifests.find(({ id }) => id === selectedPipelineId) ?? manifests[0];
  const selectedModel = models.find(({ id }) => id === selectedModelId);
  const visibleModels = useMemo(
    () =>
      models.filter(({ capabilities }) =>
        capabilities.includes(selectedCapability),
      ),
    [models, selectedCapability],
  );
  const zoomedModel = models.find(({ id }) => id === zoomedModelId);

  const handlePipelineChange = (pipelineId: string) => {
    setSelectedPipelineId(pipelineId);
    const next = manifests.find(({ id }) => id === pipelineId);
    if (next && !next.capabilities.includes(selectedCapability)) {
      setSelectedCapability(next.capabilities[0]);
    }
  };

  const handleCapabilityChange = (capability: EnhancementCapability) => {
    setSelectedCapability(capability);
    const nextModel = models.find(({ capabilities }) =>
      capabilities.includes(capability),
    );
    if (nextModel) setSelectedModelId(nextModel.id);
  };

  return (
    <div className="flex flex-col gap-4">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button className="btn btn-primary justify-start border-border">
            <SwatchBookIcon className="mr-2 h-5 w-5" />
            {selectedModel?.displayName ?? selectedModelId}
          </button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Choose a pipeline, capability, and model</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[650px] pr-4">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-2 text-sm font-medium">
                Pipeline
                <select
                  className="select select-bordered"
                  value={selectedPipelineId}
                  onChange={(event) => handlePipelineChange(event.target.value)}
                >
                  {manifests.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.displayName}
                    </option>
                  ))}
                </select>
              </label>

              {manifest && (
                <div className="rounded-btn border border-base-content/10 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <strong>{manifest.displayName}</strong>
                    <span className="badge badge-neutral">
                      {manifest.runtime.kind}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-base-content/70">
                    {manifest.author.name} · {manifest.license.spdx}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {manifest?.capabilities.map((capability) => (
                  <button
                    key={capability}
                    className={`btn btn-sm ${
                      selectedCapability === capability
                        ? "btn-secondary"
                        : "btn-ghost"
                    }`}
                    onClick={() => handleCapabilityChange(capability)}
                  >
                    {CAPABILITY_LABELS[capability]}
                  </button>
                ))}
              </div>

              {visibleModels.map((model) => (
                <button
                  key={`${model.source}:${model.id}`}
                  className="btn !h-auto !w-full !flex-col !items-start !rounded-sm !p-4"
                  onClick={() => {
                    setSelectedModelId(model.id);
                    setOpen(false);
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <p className="font-semibold">{model.displayName}</p>
                    <span className="badge badge-outline">{model.source}</span>
                  </div>
                  <p className="text-left font-normal leading-normal text-base-content/70">
                    {model.description}
                  </p>
                  {model.source === "bundled" && (
                    <div className="relative mt-2 h-44 w-full overflow-hidden rounded-sm">
                      <div className="flex h-full w-full">
                        <img
                          src={`./model-comparison/${model.id}/before.webp`}
                          alt="Before enhancement"
                          className="h-full w-1/2 object-cover"
                        />
                        <img
                          src={`./model-comparison/${model.id}/after.webp`}
                          alt="After enhancement"
                          className="h-full w-1/2 object-cover"
                        />
                      </div>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute right-2 top-2"
                        onClick={(event) => {
                          event.stopPropagation();
                          setZoomedModelId(model.id);
                        }}
                      >
                        <Maximize2 className="h-4 w-4" />
                        <span className="sr-only">Zoom comparison</span>
                      </Button>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!zoomedModel}
        onOpenChange={(value) => !value && setZoomedModelId(null)}
      >
        <DialogContent
          className="h-screen w-screen max-w-full p-0"
          hideCloseButton
        >
          {zoomedModel && (
            <div className="relative flex h-full w-full bg-black">
              <img
                src={`./model-comparison/${zoomedModel.id}/before.webp`}
                alt="Before enhancement"
                className="h-full w-1/2 object-contain"
              />
              <img
                src={`./model-comparison/${zoomedModel.id}/after.webp`}
                alt="After enhancement"
                className="h-full w-1/2 object-contain"
              />
              <button
                className="btn btn-circle btn-secondary absolute right-4 top-4"
                onClick={() => setZoomedModelId(null)}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SelectModelDialog;
