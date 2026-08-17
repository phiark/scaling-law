# Pipeline integration

## Goal

A new open-source model family should integrate by adding an adapter and manifest, not by duplicating the app workflow or adding new IPC channel names.

## Manifest requirements

Every manifest must include:

- a unique stable ID and `schemaVersion: 1`;
- product-facing display name and adapter version;
- author/homepage plus an SPDX expression and notice path;
- one or more of `upscale`, `restore`, `denoise`, `deblur`, `colorize`;
- exactly one runtime kind: `bundled-cli`, `external-cli`, or `localhost-service`;
- model entries with stable IDs, capabilities, provenance, and scale where applicable;
- output formats and typed parameters.

Do not erase upstream model or project names. Product identity and model provenance are different concerns.

## Adapter requirements

An adapter must:

1. Probe without downloading or mutating anything.
2. Return model metadata, including local custom models when supported.
3. Reject missing inputs, unsupported capabilities/formats, incomplete model files, unsafe service URLs, and unwritable outputs before execution.
4. Honor the abort signal and terminate child work.
5. Emit normalized progress stages and throw an error with a stable code.
6. Return all output paths.

## Runtime choices

### Bundled CLI

Use for a runtime distributed with the app. Keep executable provenance and license notices. The current NCNN adapter uses this mode.

### External CLI

Use when the user provides a local executable. It must be explicitly configured and probed; never search arbitrary system paths silently.

### Localhost service

Only HTTP(S) loopback addresses are accepted. Remote hosts, LAN addresses, and implicit cloud fallbacks are forbidden.

### Managed package

Managed packages may only come from `https://github.com/phiark/scaling-law/releases/download/...`, must match a published SHA-256, and must pass strict macOS code-signature verification. Installation and download UI must be explicit.

## Acceptance checklist

- Manifest and registry unit tests
- Argument or request mapping tests
- Validation and error-code tests
- Cancellation and progress tests
- Loopback rejection tests for service adapters
- License and provenance notices
- No startup network request
- Universal macOS packaging check
