# @spences10/pi-redact

## 0.1.2

### Patch Changes

- ec34ded: Fix `!` commands failing with "Cannot find package
  '@earendil-works/pi-coding-agent'" when pi-redact is installed with
  `pi install`. The `user_bash` handler now imports Pi's bash
  operations statically, so Pi's extension loader supplies the
  package. Thanks @gadenbuie for the report and the diagnosis (#711).

## 0.1.1

### Patch Changes

- 2c37f84: Stop breaking the prompt cache. Redaction of request
  messages now runs only in `context_with_system`, keeps messages with
  nothing to redact as the same objects, and returns nothing when no
  message changed. The old `context` handler made Pi merge its system
  messages on every request, so each `tool_search` load rewrote the
  cached prompt prefix. Thanks @tekumara for the report and the
  analysis (#716, #717).

## 0.1.0

### Minor Changes

- fb35ffc: Improve secret detection and structured sanitization while
  preserving live streaming, confirmation safeguards, and diagnostic
  compatibility.

## 0.0.16

### Patch Changes

- d15e4b8: Ship extension changelogs, announce launcher updates,
  distinguish cost estimates, and display responding models alongside
  requests.

## 0.0.15

### Patch Changes

- 7734992: Redact lowercase prefixed TOML secrets and direct shell
  output before both enter the model context.

## 0.0.14

### Patch Changes

- c425095: Generate shared README maintenance blocks deterministically
  and validate package documentation links without removing
  package-specific guidance.

## 0.0.13

### Patch Changes

- 907fc81: Harden secret redaction and destructive command detection
  across chunked output, wrappers, aliases, and heredoc input.

## 0.0.12

### Patch Changes

- 96071d3: Add package preview image to package READMEs so npm pages
  display consistent project branding.

## 0.0.11

### Patch Changes

- 599b355: Improve package README openings and descriptions to
  emphasize user benefits and clarify pi-skills/pi-recall positioning.

## 0.0.10

### Patch Changes

- a040ea3: Standardize package scripts through Vite+ and refresh
  README badges/development guidance across published packages.

## 0.0.9

### Patch Changes

- ffea37e: Standardize shared dependency versions through pnpm catalog
  and align package dev dependencies for CI.

## 0.0.8

### Patch Changes

- bea8707: Add package-specific homepage links so Pi gallery pages
  point to each package README.
- 3e91b90: Add shared package gallery preview image to all Pi package
  manifests.

## 0.0.7

### Patch Changes

- 8944bf8: Move Pi core runtime packages to peer dependencies for
  safer external extension installs.

## 0.0.6

### Patch Changes

- dacf04d: Simplify skills TUI navigation, split importable skill
  actions, and clarify profile policy/rule wording.
- 44136fe: Migrate Pi core dependencies from Mario Zechner scope to
  Earendil Works package scope.

## 0.0.5

### Patch Changes

- 9bbacf1: Improve pi-context chunk retrieval UX with first chunk
  receipts, aliases, and helpful miss messages.

## 0.0.4

### Patch Changes

- ca3d5e5: Harden redaction, document eval workflow, align Node
  support, and clarify SQLite warning policy across packages.
- f3c5600: Fix redaction false positives for source variables and
  clear MCP request timers after completion.
- d8c5c5b: Replace hand-coded workspace dependency builds with pnpm
  graph-backed self tasks and script consistency tests.

## 0.0.3

### Patch Changes

- 627f483: Standardize package READMEs with npm badges, Vite+/Vitest
  messaging, installation, and development docs.

## 0.0.2

### Patch Changes

- 5c37302: Align workspace Pi dependencies and group Renovate updates
  to prevent duplicate extension API types.

## 0.0.1

### Patch Changes

- ada9a75: Split redaction and telemetry into installable Pi workspace
  packages with dedicated documentation and extension manifests.
- a6ff57b: Extract MCP, LSP, and skills into public installable Pi
  workspace packages.
- 148aa42: Add recall and nopeek prompt reminder packages with
  background recall sync on session lifecycle.
