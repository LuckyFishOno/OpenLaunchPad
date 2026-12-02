# Documentation index

Use the task table to open only the reference you need. Paths and workflows here
describe the repository; historical measurements retain their original context.

## Start by task

| Task | Reference |
| --- | --- |
| Install, use, or troubleshoot first launch | [English README](../README.md) · [繁體中文 README](../README.zh-TW.md) |
| Build, test, lint, or regenerate Xcode | [Development](DEVELOPMENT.md) |
| Find the implementation for a behavior | [Architecture source map](ARCHITECTURE.md#source-map) |
| Understand persistence, discovery, rendering, or interactions | [Architecture](ARCHITECTURE.md) |
| Run an AppKit regression check | [Runtime checks](../Tests/Runtime/README.md) |
| Package a DMG, publish an update, or recover a failed publish | [Releasing](RELEASING.md) |
| Prepare a contribution | [Contributing](../CONTRIBUTING.md) |
| Review version history | [Changelog](../CHANGELOG.md) |
| Prepare an announcement | [Launch copy](LAUNCH_COPY.md) |

## Technical references

| Reference | Scope |
| --- | --- |
| [Memory](MEMORY.md) | Wallpaper/icon ownership, historical footprint measurements, visible 4K acceptance |
| [Paging performance](PAGING_PERFORMANCE.md) | Motion/input invariants, historical layer-leak comparison, diagnostic mode |
| [Multi-display and accessibility](MULTI_DISPLAY_ACCESSIBILITY.md) | Dated LTR/RTL and Reduce Motion verification matrix and its limits |

Measurement counts and machine-specific results in these references are historical
evidence. Run the checks against the current checkout to establish a new result.

## Authority and maintenance

- `project.yml`: Xcode targets, minimum macOS, application versions, Sparkle pin,
  update feed/key, and build settings. Regenerate the checked-in Xcode project
  after changing it.
- `Package.swift`: SwiftPM core libraries and test targets; it does not build the UI.
- Source and tests: implemented behavior. If prose conflicts, inspect the relevant
  path and update the documentation with the code change.
- Keep installation and behavior in both READMEs consistent. Keep historical
  release notes in the changelog; do not use old validation counts as current proof.

Local agent handoffs, agent entry files, and the website directory are intentionally
gitignored. They are maintained separately in this checkout and are not required
to build from a fresh clone.
