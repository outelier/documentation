---
title: Outpack
description: Orchestrate external builds across a target matrix and produce deterministic, checksummed artifacts.
---

Outpack is designed to run your existing build commands across a matrix of targets, then package the results into deterministic archives with checksums and a machine-readable **artifact manifest**. It is the build and packaging stage of the Outelier workflow and depends on no other tool at runtime.

> **In development.** Outpack has no public release yet. This page describes planned behavior and is not a set of runnable instructions.

## Common use cases

- Build native binaries for Linux, macOS, and Windows on `amd64` and `arm64` from one configuration.
- Keep a split CI design where one job builds and another packages without repeating work.
- Produce identical archives and checksums from the same inputs.
- Hand a complete artifact manifest to Outpublish instead of making it glob a directory.

## Planned capabilities

| Area | Planned behavior |
| :--- | :--- |
| Build matrix | Expand OS, architecture, and custom dimensions and run configured commands per target |
| Packages | Collect built files, detect collisions, and create `.tar.gz`, `.zip`, or raw artifacts |
| Integrity | Record SHA-256 checksums and run user-configured verification commands |
| Artifact manifest | Write a structured JSON record of every artifact for downstream publication |

## Inputs and outputs

**Inputs** are a release version, external build commands, a matrix definition, and the files those commands produce. **Outputs** are distribution archives, a checksums file, and an artifact manifest.

Outpack never implements a compiler, installs SDKs, resolves dependencies, or rewrites source. It orchestrates whatever external build system you already use.

## Outcomes

A build run produces a set of archives, a checksums file, and an artifact manifest for one release version. Failed targets are reported instead of disappearing, so the release either completes or exposes what is missing.

## Where it fits

Outpack consumes the version produced by [Outrelease](/outrelease) and hands verified artifacts to [Outpublish](/outpublish). The tools share [configuration rules](/references/configuration) and [CLI conventions](/references/cli-contract).

## Explore

- [Build matrix](/outpack/build-matrix) explains how one configuration becomes many builds.
- [Packages and archives](/outpack/packaging) covers naming, formats, and determinism.
- [Checksums and verification](/outpack/verification) explains the integrity checks.
- [Artifact manifest](/outpack/artifact-manifest) defines the handoff to Outpublish.
