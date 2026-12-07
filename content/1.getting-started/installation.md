---
title: Installation
description: How to build Outgit from source, and what availability to expect from the other Outelier tools.
---

No Outelier tool publishes a binary, package, or release channel yet. This page explains how to get a working Outgit executable from its repository source and what the other three products currently offer.

## Build Outgit from source

Outgit is a Go program. Building it requires the Go toolchain; the resulting executable is native and needs no language runtime.

1. Get the source. Clone `https://github.com/outelier/outgit`, or use an existing local checkout.
2. From the repository root, build the executable:

   ```bash
   go build -o outgit ./cmd/outgit
   ```

   The build downloads the shared `github.com/outelier/core` module that Outgit depends on.
3. Confirm that the executable starts:

   ```bash
   ./outgit --version
   ```

   A source build reports `devel`. `--version` prints the binary's own version, not a release or configuration version.

Place the executable on your `PATH`, or call it by its path. The build output is a single native binary with no runtime dependency on Go, Node.js, or a JVM.

## What is available today

| Tool | Availability |
| :--- | :--- |
| Outgit | Source build; hook management works, and Run on Staged runs tasks transactionally or previews a read-only plan |
| Outrelease | In development; [read-only planning](/outrelease/cli) is available in a development checkout, but there is no public release |
| Outpack | In development; design only, with no runnable commands |
| Outpublish | In development; design only, with no runnable commands |

Do not infer a release from the existence of this documentation or from the distribution model in the [distribution reference](/references/distribution). That page records the contract the tools are designed to follow.

## Preview, then run, in a disposable repository

A Run on Staged real run can change the effective index and matched worktree paths.
Preview the plan first, then try the real run only in a throwaway repository:

```bash
outgit --dry-run run-on-staged
outgit --dry-run hooks install pre-commit
```

A dry run writes nothing, takes no exclusive access, and is safe to repeat. A real
run is transactional, preserves partially staged content, and rolls back a task
failure before restaging. The transactional path requires Git 2.43 or newer. If a run is interrupted, follow the [Outgit recovery guide](/outgit/recovery). Work through [Set up Outgit](/outgit/setup) before using it in a repository you care about.

## Next steps

- [Set up Outgit](/outgit/setup) validates a source build in a disposable Git repository.
- [Workflow](/getting-started/workflow) shows how the four tools are designed to connect.
- [Distribution](/references/distribution) describes the intended release contract across platforms.
- Product-specific first steps are in the [Outgit](/outgit), [Outrelease](/outrelease), [Outpack](/outpack), and [Outpublish](/outpublish) sections.
