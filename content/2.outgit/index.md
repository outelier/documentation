---
title: Outgit
description: Manage Git hooks and run transactional tasks on staged files in any Git repository.
---

Outgit manages Git hooks and runs the commands you configure for them. It owns only
the wrappers it installs, refuses to replace hooks it does not own, and runs
commands directly without a shell. It works in any Git repository, in any
language, and does not require the other Outelier tools.

> Outgit is under active development. These pages describe the local
> implementation only. There is no public binary, package, or release channel; use
> a source build and keep hook activation tests in a disposable repository.

## What this build supports

| Area | Behavior |
| :--- | :--- |
| Configuration | Strict YAML discovery, validation, and a starter file |
| Diagnostics | `doctor` checks Git, configuration, and the hooks path |
| Hook lifecycle | Install, uninstall, and inspect ownership of wrappers |
| Manual hooks | Run a configured hook with arguments, `stdin`, and stream forwarding |
| Run on Staged | Run configured tasks transactionally against staged files, or preview the plan read-only with `--dry-run` |

Run on Staged preserves partially staged content, restages only changed matched
paths, and rolls back a task failure before restaging. Invoke it directly or try
the [owned Git hooks](/outgit/hooks) in a disposable repository. Direct runs
support standalone alternate indexes; `--dry-run` previews the plan without
writing. The transactional path uses Git 2.43 or newer.

Test hooks in a disposable repository before activating them with the owner's
approval in a working checkout. Do not write the same index or matched worktree
paths while a run is active. An unreconciled transaction retains its evidence and
blocks new runs; see [Recovery](/outgit/recovery).

## Inputs and outputs

Outgit reads:

- a Git repository discovered from the effective working directory;
- a strict YAML configuration file, either dedicated or a section of a unified
  Outelier file; and
- the hook names and forwarded arguments you pass on the command line.

Outgit writes:

- hook wrapper scripts in Git's effective hooks directory, only when you install
  them;
- the effective index and matched worktree paths during a Run on Staged run, only
  for content the tasks change;
- one JSON value on `stdout` for supported commands in `--json` mode, except
  `hooks run`, which streams child output; and
- an exit code defined by the shared Outelier CLI contract.

## Next steps

- [Set up Outgit](/outgit/setup) — prepare a build and validate it in a
  disposable repository.
- [Git hooks](/outgit/hooks) — ownership, inspection, dry runs, and removal.
- [Run hooks manually](/outgit/run-hooks) — arguments, `stdin`, and streams.
- [Run on Staged](/outgit/run-on-staged) — transactional runs, dry-run plans,
  effective indexes, and rollback.
- [Configuration](/outgit/configuration) — the field reference.
- [CLI reference](/outgit/cli) — commands, flags, JSON shapes, and exit codes.
- [Troubleshooting](/outgit/troubleshooting) — common failures and fixes.

For shared contracts, see [configuration](/references/configuration) and the
[CLI contract](/references/cli-contract). For how Outgit fits with Outrelease,
Outpack, and Outpublish, see the [workflow overview](/getting-started/workflow).
