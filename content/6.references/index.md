---
title: References
description: Shared architecture, repository map, configuration, CLI conventions, and distribution contract for the Outelier suite.
---

The reference covers the contracts shared by the Outelier tools. Product-specific commands and workflows live in each product section.

Outgit implements these shared contracts today through the `core` module. Outrelease, Outpack, and Outpublish are designed to use the same contracts as they ship.

## Architecture and repositories

- [Architecture](/references/architecture) explains the six repositories and the principles that connect the four products.
- [Repositories](/references/repositories) maps each repository to its role.

## Shared interfaces

- [Configuration](/references/configuration) defines discovery order, explicit selection, and strict YAML validation.
- [CLI contract](/references/cli-contract) defines built-in commands, global flags, argument handling, output streams, and exit codes.
- [Distribution](/references/distribution) describes the distribution contract the native binaries are designed to follow.

To choose a tool or take the first steps, return to [Getting Started](/getting-started).
