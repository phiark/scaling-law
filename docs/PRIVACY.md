# Privacy and network boundary

Scaling Law is local-first.

## No implicit network activity

On launch and during ordinary pipeline/model selection, Scaling Law does not contact Firebase, PostHog, analytics services, news feeds, waitlists, account systems, or model providers. Images and paths are not uploaded.

## Explicit network actions

The only product network actions designed into this foundation are:

- a user clicking **Check for updates**;
- a separate user click to download an available update from `phiark/scaling-law` Releases;
- a future explicit managed-runtime install from the same Releases source.

Adapters may connect to an already-running service only when its URL resolves to HTTP(S) loopback. No remote or LAN service endpoint is accepted.

## Local storage

Settings and logs live under the independent Scaling Law application data directory. The application does not import, migrate, or modify the official Upscayl data directory.

Input and output paths can themselves point at a network or synced folder if the user chooses one; that behavior belongs to the selected filesystem location, not to an app upload feature.
