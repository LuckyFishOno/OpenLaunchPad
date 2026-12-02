# Contributing to OpenLaunchPad

Thanks for helping improve OpenLaunchPad.

[Documentation index](docs/README.md) · [Development workflow](docs/DEVELOPMENT.md)

## Before you start

OpenLaunchPad is a native macOS application written in Swift 6 with AppKit and Core Animation. Changes should preserve the project's native architecture and documented-system-API approach.

For bugs involving layout, dragging, paging, folders, or multiple displays, please include:

- macOS version
- Mac model and Apple silicon generation
- Built-in or external display model
- Display resolution and scaling mode
- Whether multiple displays were connected
- Clear reproduction steps
- A screen recording when the issue is visual or timing-sensitive

## Build

Requirements:

- macOS 15 or later
- Apple silicon Mac
- Xcode 26 or later
- Swift 6
- XcodeGen 2.42 or later only when regenerating the Xcode project

Build with:

```bash
xcodebuild \
  -project OpenLaunchPad.xcodeproj \
  -scheme OpenLaunchPad \
  -configuration Debug \
  build
```

## Test

Before opening a pull request, run:

```bash
swift test

xcodebuild \
  -project OpenLaunchPad.xcodeproj \
  -scheme OpenLaunchPad \
  -destination 'platform=macOS' \
  test
```

Please keep changes focused, explain user-visible behavior changes, and include regression coverage when fixing layout or state-machine bugs.

For UI changes, also select the relevant [AppKit runtime checks](Tests/Runtime/README.md).
They are separate from the Xcode test action. Match visual changes with manual
verification on the relevant displays and Reduce Motion setting. Documentation-only
changes need path/link and command verification rather than new behavior tests.

When changing targets/settings, update `project.yml` and regenerate with
`xcodegen generate`. Keep both READMEs and the relevant design/workflow documents
consistent with user-visible changes.

## Pull requests

A good pull request includes:

1. The problem being solved.
2. The approach taken.
3. Any behavior or compatibility tradeoffs.
4. Test coverage or manual verification performed.
5. Before/after screenshots or recordings for visual changes.

Small, focused pull requests are easier to review and merge.
