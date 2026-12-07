---
title: Getting Started
description: Choose an Outelier tool and take the first verified steps.
---

Outelier is a suite of four standalone command-line tools for the workflow around your application: Git hooks, release planning, packaging, and publication. Each tool is independent, and you never need the whole suite to start.

## Choose a tool

| Goal | Tool | Status | Start here |
| :--- | :--- | :--- | :--- |
| Manage and run Git hooks, and run tasks on staged files | Outgit | Source build; hooks and direct transactional Run on Staged available | [Outgit](/outgit) |
| Plan a version and create a release revision | Outrelease | In development | [Outrelease](/outrelease) |
| Build and package reproducible artifacts | Outpack | In development | [Outpack](/outpack) |
| Verify and publish artifacts | Outpublish | In development | [Outpublish](/outpublish) |

There is no published binary, package, or release channel for any Outelier tool yet. Build Outgit from its repository source. Use a disposable repository for experiments, preview Run on Staged with `--dry-run`, and run tasks or install hooks only where you accept the change. Outrelease has [read-only planning commands](/outrelease/cli) in development checkouts. Outpack and Outpublish describe their intended design.

## First steps

- [Installation](/getting-started/installation) explains how to build Outgit from source and what to expect from the other three tools.
- [Workflow](/getting-started/workflow) shows how the four tools are designed to connect when you use more than one.

## Shared conventions

All Outelier CLIs are designed around the same configuration discovery, global flags, and output conventions. Read the [configuration reference](/references/configuration) and [CLI contract](/references/cli-contract) once. Outgit implements them today, and the other product pages build on the same contract.
