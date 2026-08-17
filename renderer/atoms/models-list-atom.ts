import { atom } from "jotai";
import {
  PipelineManifest,
  PipelineModel,
  TaskEvent,
} from "@common/pipelines/types";
import { NCNN_MANIFEST } from "@common/pipelines/ncnn-manifest";

export const pipelineManifestsAtom = atom<PipelineManifest[]>([NCNN_MANIFEST]);
export const pipelineModelsAtom = atom<PipelineModel[]>(NCNN_MANIFEST.models);
export const activeTaskIdAtom = atom("" as string | null);
export const latestTaskEventAtom = atom({} as TaskEvent | null);
