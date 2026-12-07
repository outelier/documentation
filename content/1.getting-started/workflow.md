---
title: Workflow
description: How Outgit, Outrelease, Outpack, and Outpublish are designed to connect without coupling.
---

The four tools are designed to fit into one delivery order, but none requires another. Only Outgit has a working command-line interface today. The other three products are still in development, so this page shows the intended shape of the workflow rather than a runnable end-to-end walkthrough.

```text
Local development     outgit       Manage and run configured Git hooks
Release preparation   outrelease   Compute a version, update the changelog, create a release revision
Build                 outpack      Expand a build matrix and package artifacts
Publish               outpublish   Verify artifacts and send them to configured destinations
```

## Where each tool fits

### Validate before committing

[Outgit](/outgit) manages Git hooks and runs the commands you configure. You can use it on its own. `outgit run-on-staged` runs tasks transactionally against staged files, and `outgit --dry-run run-on-staged` previews the plan without writing. You can also try [Run on Staged with the owned Git hooks](/outgit/hooks) in a disposable repository. The transactional path requires Git 2.43 or newer.

### Prepare a release revision

[Outrelease](/outrelease) is designed to turn commit history, or an explicit version, into a release plan. Its outputs are repository artifacts such as a changelog, commit, and annotated tag. It does not build or upload application binaries.

### Build and package

[Outpack](/outpack) is designed to run the build commands you configure for each target and package the results. Its outputs are files and metadata: archives, checksums, and an artifact manifest.

### Publish verified artifacts

[Outpublish](/outpublish) is designed to consume packaged artifacts, verify them, and publish them to configured destinations. It can resume a partial publication rather than starting over.

## Connecting the stages

The tools are designed to communicate through ordinary files and Git state, not through a shared daemon or runtime:

- A release version or tag can be passed explicitly to the next tool.
- An artifact manifest and checksums describe what was built.
- Publication reads the artifacts and verifies them before sending anything.

Because these are explicit inputs and outputs, you can replace one tool with an existing ecosystem utility, run a stage in a different job or system, or stop after packaging.

## Shared conventions

The tools are separate programs with shared CLI conventions:

- [Configuration](/references/configuration) uses the same discovery order and strict YAML validation in every tool.
- [CLI conventions](/references/cli-contract) define global flags, exit codes, and output streams.
- [Distribution](/references/distribution) describes how the binaries themselves are intended to be delivered.

Outgit and Outrelease’s [read-only planning commands](/outrelease/cli) use these conventions. Outpack and Outpublish are still in development. Continue with a product section to see the concrete inputs, outputs, and decisions for that tool.
