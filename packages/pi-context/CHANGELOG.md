# @spences10/pi-context

## 0.3.4

### Patch Changes

- Updated dependencies [ec34ded]
  - @spences10/pi-redact@0.1.2

## 0.3.3

### Patch Changes

- Updated dependencies [2c37f84]
  - @spences10/pi-redact@0.1.1

## 0.3.2

### Patch Changes

- Updated dependencies [fb35ffc]
  - @spences10/pi-redact@0.1.0

## 0.3.1

### Patch Changes

- 75b417e: Refactor nested ternaries into explicit branches across
  packages, preserving existing behavior and improving code
  readability.
- d15e4b8: Ship extension changelogs, announce launcher updates,
  distinguish cost estimates, and display responding models alongside
  requests.
- Updated dependencies [75b417e]
- Updated dependencies [d15e4b8]
  - @spences10/pi-tui-modal@0.0.25
  - @spences10/pi-redact@0.0.16
  - @spences10/pi-settings@0.1.1
  - @spences10/pi-sqlite-core@0.0.3

## 0.3.0

### Minor Changes

- 3e180e8: Breaking: codemode now returns objects; preserve
  intermediates, defer maintenance, shorten receipts, and document
  reproducible benchmarks.

## 0.2.1

### Patch Changes

- 2dc4d54: Preserve oversized failed tool diagnostics in session
  history instead of replacing them with expiring receipts.

## 0.2.0

### Minor Changes

- efe01c2: Run my-pi on upstream Pi with /extensions toggles; drop
  code upstream now covers.

### Patch Changes

- Updated dependencies [efe01c2]
  - @spences10/pi-settings@0.1.0

## 0.1.16

### Patch Changes

- Updated dependencies [7734992]
  - @spences10/pi-redact@0.0.15

## 0.1.15

### Patch Changes

- 93c392c: Bound Team Mode list pagination and update nopeek guidance
  for safer ephemeral-shell secret execution workflows.

## 0.1.14

### Patch Changes

- b2f1fdd: Prevent Codex schema failures by restricting constrained
  sampling to closed tools with fully required parameters.

## 0.1.13

### Patch Changes

- 5e8460c: Prefer strict JSON Schema sampling for eligible context,
  LSP, harness, Factory, and Team Mode tools.

## 0.1.12

### Patch Changes

- Updated dependencies [f74108d]
  - @spences10/pi-settings@0.0.3

## 0.1.11

### Patch Changes

- Updated dependencies [785685f]
  - @spences10/pi-tui-modal@0.0.24

## 0.1.10

### Patch Changes

- c425095: Generate shared README maintenance blocks deterministically
  and validate package documentation links without removing
  package-specific guidance.
- Updated dependencies [7c23018]
- Updated dependencies [c425095]
  - @spences10/pi-tui-modal@0.0.23
  - @spences10/pi-redact@0.0.14

## 0.1.9

### Patch Changes

- Updated dependencies [907fc81]
  - @spences10/pi-redact@0.0.13

## 0.1.8

### Patch Changes

- df03901: Replace explicit any usages with precise shared, inferred,
  and fixture types throughout the monorepo safely.
- Updated dependencies [df03901]
  - @spences10/pi-tui-modal@0.0.22

## 0.1.7

### Patch Changes

- Updated dependencies [6421930]
  - @spences10/pi-tui-modal@0.0.21

## 0.1.6

### Patch Changes

- 7bdc98e: Deduplicate shared input string extraction, simplify
  observability internals, and centralize pi-context test helpers.
- Updated dependencies [7bdc98e]
  - @spences10/pi-settings@0.0.2

## 0.1.5

### Patch Changes

- 952589f: Add shared SQLite busy retry and transaction helpers across
  database-backed Pi packages.
- 85f7efb: Add shared SQLite helpers for busy handling and consistent
  pragmas across Pi database-backed packages.
- Updated dependencies [952589f]
- Updated dependencies [85f7efb]
  - @spences10/pi-sqlite-core@0.0.2

## 0.1.4

### Patch Changes

- a3ab84c: Improve pi-context scoped dedupe, capture receipts,
  retrieval guidance, and eval coverage for safer context use.

## 0.1.3

### Patch Changes

- 629f238: Refactor context, observability, and API modules into
  focused files, eliminating architecture boundary advisories.

## 0.1.2

### Patch Changes

- a123aa1: Improve context sidecar retrieval with snippet search,
  capped neighboring chunks, export guidance, and benchmark docs.

## 0.1.1

### Patch Changes

- d158bf5: Default context_export to managed sidecar export directory
  with retention cleanup for old exported files.

## 0.1.0

### Minor Changes

- 7e83a2e: Add `context_export` to write sidecar chunks directly to
  files without loading content into model context.

  Stored chunks now reconstruct losslessly for full-source exports,
  which verify against the stored content hash. Exact chunk
  retrieval/export now honors project/session scope unless
  `global: true` is passed.

### Patch Changes

- d84423e: Document pi-context root exports as supported programmatic
  API for integrations and harnesses.
- Updated dependencies [f038302]
- Updated dependencies [7b6253e]
  - @spences10/pi-settings@0.0.1

## 0.0.24

### Patch Changes

- 59f41de: Split context store registry, retrieval, and maintenance
  helpers into focused modules with co-located tests.
- 8e07202: Fix context_stats global mode to match context menu by
  avoiding accidental current-session scoping.

## 0.0.23

### Patch Changes

- 90b34d2: Centralize user settings across packages while preserving
  portable MCP server configuration in mcp.json.

## 0.0.22

### Patch Changes

- 96071d3: Add package preview image to package READMEs so npm pages
  display consistent project branding.
- Updated dependencies [96071d3]
  - @spences10/pi-tui-modal@0.0.20
  - @spences10/pi-redact@0.0.12

## 0.0.21

### Patch Changes

- Updated dependencies [7d90676]
  - @spences10/pi-tui-modal@0.0.19

## 0.0.20

### Patch Changes

- 7bc2581: Improve context sidecar TUI text formatting, global stats
  display, readable sizes, and remove markdown artifacts.
- 599b355: Improve package README openings and descriptions to
  emphasize user benefits and clarify pi-skills/pi-recall positioning.
- Updated dependencies [599b355]
  - @spences10/pi-tui-modal@0.0.18
  - @spences10/pi-redact@0.0.11

## 0.0.19

### Patch Changes

- a040ea3: Standardize package scripts through Vite+ and refresh
  README badges/development guidance across published packages.
- Updated dependencies [a040ea3]
  - @spences10/pi-tui-modal@0.0.17
  - @spences10/pi-redact@0.0.10

## 0.0.18

### Patch Changes

- ffea37e: Standardize shared dependency versions through pnpm catalog
  and align package dev dependencies for CI.
- Updated dependencies [ffea37e]
  - @spences10/pi-tui-modal@0.0.16
  - @spences10/pi-redact@0.0.9

## 0.0.17

### Patch Changes

- Updated dependencies [600dbac]
  - @spences10/pi-tui-modal@0.0.15

## 0.0.16

### Patch Changes

- e58b031: Add missing per-file smoke tests across packages and enable
  full test runs for weakly covered modules
- Updated dependencies [2305de8]
- Updated dependencies [e58b031]
  - @spences10/pi-tui-modal@0.0.14

## 0.0.15

### Patch Changes

- e14275b: Improve pi-context search fallback behavior and add
  deterministic before-after eval harness for retrieval scenarios
- bea8707: Add package-specific homepage links so Pi gallery pages
  point to each package README.
- 7db4cfc: Improve context retrieval guidance, cross-session dedupe,
  source-id scoping, and expanded eval coverage.
- 3e91b90: Add shared package gallery preview image to all Pi package
  manifests.
- Updated dependencies [bea8707]
- Updated dependencies [3e91b90]
  - @spences10/pi-redact@0.0.8

## 0.0.14

### Patch Changes

- 8944bf8: Move Pi core runtime packages to peer dependencies for
  safer external extension installs.
- Updated dependencies [8944bf8]
  - @spences10/pi-tui-modal@0.0.13
  - @spences10/pi-redact@0.0.7

## 0.0.13

### Patch Changes

- Updated dependencies [c771d16]
  - @spences10/pi-tui-modal@0.0.12

## 0.0.12

### Patch Changes

- Updated dependencies [7fcd066]
  - @spences10/pi-tui-modal@0.0.11

## 0.0.11

### Patch Changes

- 0f63525: Split oversized context, modal, and team command modules
  into smaller focused implementation files.
- Updated dependencies [0f63525]
  - @spences10/pi-tui-modal@0.0.10

## 0.0.10

### Patch Changes

- dacf04d: Simplify skills TUI navigation, split importable skill
  actions, and clarify profile policy/rule wording.
- 44136fe: Migrate Pi core dependencies from Mario Zechner scope to
  Earendil Works package scope.
- Updated dependencies [dacf04d]
- Updated dependencies [44136fe]
  - @spences10/pi-tui-modal@0.0.9
  - @spences10/pi-redact@0.0.6

## 0.0.9

### Patch Changes

- Updated dependencies [fd8a6ae]
  - @spences10/pi-tui-modal@0.0.8

## 0.0.8

### Patch Changes

- 1ef0bb8: Fix skills reload using fresh profile config so enabled
  cl-\* skills appear after TUI reload.

## 0.0.7

### Patch Changes

- 9bbacf1: Improve pi-context chunk retrieval UX with first chunk
  receipts, aliases, and helpful miss messages.
- Updated dependencies [9bbacf1]
  - @spences10/pi-tui-modal@0.0.7
  - @spences10/pi-redact@0.0.5

## 0.0.6

### Patch Changes

- 92b9ff0: Add configurable context sidecar retention, storage caps,
  capture thresholds, and nested settings menus.

## 0.0.5

### Patch Changes

- Updated dependencies [7b27f9e]
  - @spences10/pi-tui-modal@0.0.6

## 0.0.4

### Patch Changes

- 1745de7: Refactor pi-context store into focused schema, policy,
  text, and type modules without behavior changes.
- aa8cfb7: Improve extension UX with context modal, MCP profile
  picker, clearer redaction naming, and team cleanup.
- f4203a0: Document context sidecar coverage policy and prevent
  recursive indexing of context and MCP receipts.
- 63438fd: Extract pi-context SQLite schema into packaged SQL file
  with migration versioning and build/test coverage.
- c7d0025: Add context sidecar retention policy, lifecycle cleanup,
  purge filters, and stats reporting.
- fd9a2b2: Add scoped context source listing tool and command with
  filters, pagination, and metadata previews.
- 03e02a8: Deduplicate same-scope context sources and improve purge
  details with project and session filter support.
- 35d85b9: Improve context receipts, scoped stats, previews, and
  documentation for clearer sidecar retrieval UX.
- 2fa5ae5: Scope context sidecar storage and retrieval to current
  project/session with explicit global lookup.

## 0.0.3

### Patch Changes

- ca3d5e5: Harden redaction, document eval workflow, align Node
  support, and clarify SQLite warning policy across packages.
- d8c5c5b: Replace hand-coded workspace dependency builds with pnpm
  graph-backed self tasks and script consistency tests.
- Updated dependencies [ca3d5e5]
- Updated dependencies [f3c5600]
- Updated dependencies [d8c5c5b]
  - @spences10/pi-redact@0.0.4

## 0.0.2

### Patch Changes

- 2552f1f: Add comprehensive context sidecar eval tests, improve line
  chunking
