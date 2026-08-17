# Architecture

Scaling Law has three execution layers:

1. The renderer chooses a pipeline, capability, model, input, output, and manifest-defined parameters.
2. Electron exposes a small generic IPC surface: `pipelines:list`, `pipelines:probe`, `pipelines:list-models`, `tasks:start`, `tasks:cancel`, and `tasks:event`.
3. A registered `PipelineAdapter` validates and executes the request while `TaskManager` owns IDs, lifecycle, progress, cancellation, outputs, and normalized errors.

The renderer never builds provider-specific process arguments. Adapters do not create provider-specific IPC commands.

## Core contracts

`PipelineManifest` declares:

- schema version, stable ID, display name, and version;
- author, homepage, SPDX license, and notice;
- capabilities;
- runtime kind and managed-package policy;
- models, formats, and parameter schema.

`EnhancementTask` declares the selected pipeline/capability/model, file or directory input, output directory, optional custom-model directory, standard parameters, adapter parameters, task ID, and creation time.

`TaskEvent` normalizes `queued`, `running`, `progress`, `completed`, `failed`, and `cancelled`, including stage, numeric progress, error code/message, and output paths.

`PipelineAdapter` implements `probe`, `listModels`, `validate`, and `run`. `PipelineRegistry` rejects duplicate IDs and unknown adapters.

## Current adapter

`NcnnAdapter` owns all inherited NCNN behavior:

- bundled and custom model discovery;
- exact `.param`/`.bin` pair validation;
- single, two-pass, and batch argument construction;
- process progress and cancellation;
- Scaling Law output naming;
- optional metadata copying.

No other adapter is registered in the foundation release.

## Runtime boundary

The runtime schema supports bundled CLI, external CLI, and localhost service. `RuntimeManager` rejects non-loopback services, rejects managed downloads outside Scaling Law Releases, verifies SHA-256, and verifies macOS code signatures. Network acquisition is intentionally separate from adapter execution and must follow an explicit user action.
