---
title: Outrelease
description: Plan versions, generate changelogs, and create verified release revisions from Git history.
---

Outrelease is designed to turn committed history into a **release revision**: a changelog update, a release commit, an annotated Git tag, and an explicit push to a remote. It is the release stage of the Outelier workflow and has no runtime dependency on the other tools.

> **In development.** Outrelease has no public release. If you have a development checkout, the [CLI reference](/outrelease/cli) covers its read-only planning commands. Creating a release revision is planned.

## Common use cases

- Cut a minor or major release from Conventional Commits without choosing a version number by hand.
- Generate release notes for a release candidate, then promote that candidate to a stable version.
- Keep the changelog update, release commit, annotated tag, and push in one reviewable sequence.
- Hand a verified version, tag, and changelog to Outpack and Outpublish.

## Planned capabilities

| Area | Planned behavior |
| :--- | :--- |
| Versioning engine | Apply Semantic Versioning 2.0, infer an increment from Conventional Commits, or accept an explicit bump or exact version |
| Changelog management | Generate and update a changelog from the same commit range, with configurable sections and channel-specific notes |
| Release revision | Commit the changelog, create an annotated tag, and push the branch and tag |
| Release metadata | Emit machine-readable JSON for Outpack, Outpublish, and your own automation |

## Inputs and outputs

**Inputs** are a Git repository, a clean working tree, a reachable history and tag set, and Outrelease configuration. **Outputs** are a target version, a changelog file, a release commit, an annotated tag, and optional release metadata.

Outrelease does not rewrite application source files, dependency manifests, or build outputs.

## Outcomes

A release run produces a reviewable changelog update, a release commit, an annotated tag, and a version and tag that later stages can trust. The working tree is left clean, and no application source or dependency manifest is rewritten.

## Where it fits

The version and tag it produces become inputs to [Outpack](/outpack) and [Outpublish](/outpublish). All Outelier tools share the same [configuration rules](/references/configuration) and [CLI conventions](/references/cli-contract).

## Explore

- [Plan a release](/outrelease/plan) covers the decisions made before anything is written.
- [Versions and prereleases](/outrelease/versions) explains the version rules.
- [Configuration](/outrelease/configuration) documents the settings and defaults.
- [CLI reference](/outrelease/cli) covers the commands and JSON output.
- [Changelogs](/outrelease/changelogs) describes generated release notes.
- [Release and history](/outrelease/release) follows the commit, tag, push, and resume sequence.
- [Release metadata](/outrelease/metadata) defines the handoff to later stages.
