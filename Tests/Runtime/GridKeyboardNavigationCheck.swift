// Exercises root key routing with isolated model data; no windows or app discovery.
import AppCore
import AppKit
import DisplayCore
import LayoutCore

@main struct GridKeyboardNavigationCheck {
    @MainActor static func main() {
        precondition(
            ProcessInfo.processInfo.environment["OPENLAUNCHPAD_LAYOUT_PATH"]?.hasPrefix("/private/tmp/") == true,
            "Use an isolated layout path for this check"
        )
        _ = NSApplication.shared
        var assertions = 0
        func check(_ condition: Bool, _ message: String) {
            precondition(condition, message)
            assertions += 1
        }
        for width: CGFloat in [1024, 1710, 2560] {
            for scale: CGFloat in [1, 2] {
                for isRightToLeft in [false, true] {
                    verifyNavigation(width: width, scale: scale, isRightToLeft: isRightToLeft, check: check)
                }
            }
        }
        print("GRID KEYBOARD NAVIGATION: \(assertions) assertions passed")
    }

    @MainActor private static func key(_ code: UInt16, in root: LaunchpadRootView) {
        let event = NSEvent.keyEvent(
            with: .keyDown, location: .zero, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime,
            windowNumber: 0, context: nil, characters: "", charactersIgnoringModifiers: "",
            isARepeat: false, keyCode: code
        )!
        root.keyDown(with: event)
    }

    @MainActor private static func makeFixture(
        width: CGFloat, scale: CGFloat, isRightToLeft: Bool
    ) -> LaunchpadRootView {
        let frame = CGRect(x: 0, y: 0, width: width, height: 900)
        let display = DisplayContext(displayID: 0, frame: frame, visibleFrame: frame, backingScaleFactor: scale)
        let root = LaunchpadRootView(frame: frame, displayContext: display)
        root.userInterfaceLayoutDirection = isRightToLeft ? .rightToLeft : .leftToRight
        let metrics = root.solver.solve(display: display, requested: root.layoutPreferences, itemCount: 40)
        let firstPageCount = metrics.columns + 2
        precondition(firstPageCount + 2 <= metrics.itemsPerPage, "Fixture needs two short pages")
        root.currentMetrics = metrics
        root.applications = (0 ..< 2 * metrics.columns + 5).map { index in
            ApplicationRecord(
                displayName: "Keyboard Fixture \(index)", bundleIdentifier: "test.keyboard.\(index)",
                bundleURL: URL(fileURLWithPath: "/private/tmp/KeyboardFixture\(index).app")
            )
        }
        let items = root.applications.map {
            LauncherLayoutItem.application(LauncherApplicationReference(application: $0))
        }
        // An unresolved reference must not shift the visible page's first selection.
        let missing = ApplicationRecord(
            displayName: "Missing", bundleIdentifier: "test.keyboard.missing",
            bundleURL: URL(fileURLWithPath: "/private/tmp/KeyboardMissing.app")
        )
        root.layoutDocument = LauncherLayoutDocument(pages: [
            [.application(LauncherApplicationReference(application: missing))] + Array(items.prefix(firstPageCount)),
            [], Array(items.dropFirst(firstPageCount)),
        ])
        return root
    }
}

extension GridKeyboardNavigationCheck {
    @MainActor private static func verifyNavigation(
        width: CGFloat, scale: CGFloat, isRightToLeft: Bool, check: (Bool, String) -> Void
    ) {
        let root = makeFixture(width: width, scale: scale, isRightToLeft: isRightToLeft)
        let document = root.layoutDocument
        let metrics = root.currentMetrics!
        let columns = metrics.columns
        let firstPageCount = columns + 2
        let nextKey: UInt16 = isRightToLeft ? 123 : 124
        let previousKey: UInt16 = isRightToLeft ? 124 : 123

        for page in [0, 2] {
            for code: UInt16 in [123, 124, 125, 126] {
                root.currentPage = page
                root.selectedIndex = -1
                root.pendingPageDirection = 0
                key(code, in: root)
                check(root.selectedIndex == (page == 0 ? 0 : firstPageCount), "First arrow selects first visible item")
                check(root.currentPage == page && root.pendingPageDirection == 0, "Initial selection stays on its page")
            }
        }

        root.selectedIndex = 0
        key(nextKey, in: root)
        check(root.selectedIndex == firstPageCount && root.currentPage == 2, "Stale off-page selection is reset")
        key(nextKey, in: root)
        check(root.selectedIndex == firstPageCount + 1, "The next arrow follows visual layout direction")

        verifyPageBoundaries(in: root, nextKey: nextKey, previousKey: previousKey, check: check)

        for code: UInt16 in [123, 124, 125, 126] {
            for selection in [-1, 0, firstPageCount] {
                root.currentPage = 1
                root.selectedIndex = selection
                root.pendingPageDirection = 0
                key(code, in: root)
                check(root.currentPage == 1 && root.pendingPageDirection == 0, "Empty visible page never jumps away")
                check(root.selectedIndex == -1, "Empty page clears any stale selection")
            }
        }

        root.searchField.stringValue = "Keyboard Fixture"
        root.currentPage = 0
        root.selectedIndex = -1
        key(nextKey, in: root)
        check(root.selectedIndex == 0 && root.currentPage == 0, "Search selects its first packed result")
        key(nextKey, in: root)
        check(root.selectedIndex == 1, "Search follows directional navigation")
        root.searchField.stringValue = "No matching keyboard fixture"
        key(nextKey, in: root)
        check(root.selectedIndex == -1 && root.currentPage == 0, "Empty search results clear the selection")
        check(root.layoutDocument == document, "Keyboard navigation preserves all persisted pages and references")
    }

    @MainActor private static func verifyPageBoundaries(
        in root: LaunchpadRootView, nextKey: UInt16, previousKey: UInt16, check: (Bool, String) -> Void
    ) {
        let columns = root.currentMetrics!.columns
        let firstPageCount = columns + 2
        root.currentPage = 0
        root.selectedIndex = 2
        key(125, in: root)
        check(
            root.selectedIndex == firstPageCount - 1 && root.currentPage == 0,
            "Short row clamps within its own page"
        )
        key(125, in: root)
        check(
            root.selectedIndex == firstPageCount + 1 && root.currentPage == 2,
            "Down crosses pages in the same column"
        )
        check(root.pendingPageDirection == 2, "Page transition follows explicit boundaries across the empty page")
        key(126, in: root)
        check(
            root.selectedIndex == firstPageCount - 1 && root.currentPage == 0,
            "Up returns to the previous page's last row"
        )
        key(nextKey, in: root)
        check(root.selectedIndex == firstPageCount && root.currentPage == 2, "Horizontal next skips empty pages")
        key(previousKey, in: root)
        check(
            root.selectedIndex == firstPageCount - 1 && root.currentPage == 0,
            "Horizontal previous uses the actual page end"
        )
        root.selectedIndex = 2
        key(126, in: root)
        check(root.selectedIndex == 2 && root.currentPage == 0, "Up on the first page's top row stays in place")
    }
}
