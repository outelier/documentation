---
title: Outpublish
description: Publish pre-built, verified artifacts to ordered destinations with safe recovery.
---

Outpublish is designed to take artifacts that already exist and publish them to configured destinations. It orders targets by dependency, verifies artifacts before sending them, and handles the fact that publication across separate registries cannot be atomic.

> **In development.** Outpublish has no public release yet. This page describes planned behavior and is not a set of runnable instructions.

## Common use cases

- Publish one release to GitHub Releases, npm, and Homebrew without a separate script per registry.
- Re-run only the target that failed after a partial publication.
- Confirm credentials and artifacts before the first upload starts.
- Keep the checksum chain intact from build to published asset.

## Planned capabilities

| Area | Planned behavior |
| :--- | :--- |
| Verified ingestion | Read artifact directories and optional manifests, then check SHA-256 checksums |
| Ordered targets | Run named targets according to `depends-on` relationships |
| Safe execution | Support parallel and sequential targets, target filtering, dry-run planning, and duplicate protection |
| Recovery | Preserve successful targets, record state, and resume only what remains |

## Inputs and outputs

**Inputs** are a release version, the exact Git tag when targets reference it, an artifact directory or manifest, and credentials supplied through the environment. **Outputs** are published assets in each destination and a record of which targets completed.

Outpublish never compiles or repackages artifacts. It moves the bytes that [Outpack](/outpack) produced.

## Outcomes

A publication run leaves each configured destination with the assets it expects and records which targets completed. A partial run preserves successful targets and makes the remaining work explicit.

## Where it fits

Outpublish is the final stage. It consumes verified artifacts and the version and tag from [Outrelease](/outrelease). The tools share [configuration rules](/references/configuration) and [CLI conventions](/references/cli-contract).

## Explore

- [Verify artifacts](/outpublish/verify-artifacts) starts before any upload.
- [Publication targets](/outpublish/destinations) explains ordering and credentials.
- [Distribution channels](/outpublish/distribution) maps artifacts to the planned channels.
- [Recovery and retry](/outpublish/recovery) covers partial failure and resumption.
