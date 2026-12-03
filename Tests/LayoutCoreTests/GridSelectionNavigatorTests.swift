@testable import LayoutCore
import XCTest

final class GridSelectionNavigatorTests: XCTestCase {
    func testEmptySelectionBeginsOnCurrentPage() {
        let index = GridSelectionNavigator.nextIndex(
            from: nil, movement: .left,
            context: GridNavigationContext(
                currentPage: 2, itemsPerPage: 12, columns: 4, itemCount: 30, isRightToLeft: false
            )
        )

        XCTAssertEqual(index, 24)
    }

    func testHorizontalMovementUsesVisualDirectionInLeftToRightLayout() {
        XCTAssertEqual(next(from: 5, movement: .left, isRightToLeft: false), 4)
        XCTAssertEqual(next(from: 5, movement: .right, isRightToLeft: false), 6)
    }

    func testHorizontalMovementMirrorsVisualDirectionInRightToLeftLayout() {
        XCTAssertEqual(next(from: 5, movement: .left, isRightToLeft: true), 6)
        XCTAssertEqual(next(from: 5, movement: .right, isRightToLeft: true), 4)
    }

    func testVerticalMovementUsesColumnCountAndStopsAtEdges() {
        XCTAssertEqual(next(from: 5, movement: .up), 1)
        XCTAssertEqual(next(from: 5, movement: .down), 9)
        XCTAssertEqual(next(from: 1, movement: .up), 1)
        XCTAssertEqual(next(from: 18, movement: .down), 18)
    }

    func testInvalidGeometryHasNoSelection() {
        XCTAssertNil(
            GridSelectionNavigator.nextIndex(
                from: nil, movement: .right,
                context: GridNavigationContext(
                    currentPage: 0, itemsPerPage: 0, columns: 0, itemCount: 10, isRightToLeft: false
                )
            )
        )
    }

    func testEmptySelectionOnSavedPageUsesItsActualStartForEveryDirection() {
        for movement in [GridNavigationMovement.left, .right, .up, .down] {
            XCTAssertEqual(nextOnSavedPages(from: nil, movement: movement, page: 2), 6)
        }
    }

    func testEmptySavedPageHasNoSelection() {
        for movement in [GridNavigationMovement.left, .right, .up, .down] {
            XCTAssertNil(nextOnSavedPages(from: nil, movement: movement, page: 1))
            XCTAssertNil(nextOnSavedPages(from: 6, movement: movement, page: 1))
        }
    }

    func testOffPageAndInvalidSelectionsBeginOnVisiblePage() {
        for index in [-1, 0, 5, 14, 100] {
            XCTAssertEqual(nextOnSavedPages(from: index, movement: .right, page: 2), 6)
        }
    }

    func testHorizontalMovementCrossesShortPagesAndSkipsEmptyPages() {
        XCTAssertEqual(nextOnSavedPages(from: 5, movement: .right), 6)
        XCTAssertEqual(nextOnSavedPages(from: 6, movement: .left, page: 2), 5)
        XCTAssertEqual(nextOnSavedPages(from: 5, movement: .left, isRightToLeft: true), 6)
        XCTAssertEqual(nextOnSavedPages(from: 6, movement: .right, page: 2, isRightToLeft: true), 5)
    }

    func testVerticalMovementUsesRowsWithinShortPages() {
        XCTAssertEqual(nextOnSavedPages(from: 2, movement: .down), 5)
        XCTAssertEqual(nextOnSavedPages(from: 5, movement: .up), 1)
        XCTAssertEqual(nextOnSavedPages(from: 8, movement: .down, page: 2), 12)
        XCTAssertEqual(nextOnSavedPages(from: 12, movement: .up, page: 2), 8)
    }

    func testVerticalMovementPreservesColumnAcrossSavedPageBoundaries() {
        XCTAssertEqual(nextOnSavedPages(from: 4, movement: .down), 6)
        XCTAssertEqual(nextOnSavedPages(from: 5, movement: .down), 7)
        XCTAssertEqual(nextOnSavedPages(from: 6, movement: .up, page: 2), 4)
        XCTAssertEqual(nextOnSavedPages(from: 7, movement: .up, page: 2), 5)
        XCTAssertEqual(nextOnSavedPages(from: 9, movement: .up, page: 2), 5)
    }

    func testSavedPageEdgesStopWithoutWrapping() {
        XCTAssertEqual(nextOnSavedPages(from: 0, movement: .left), 0)
        XCTAssertEqual(nextOnSavedPages(from: 2, movement: .up), 2)
        XCTAssertEqual(nextOnSavedPages(from: 13, movement: .right, page: 2), 13)
        XCTAssertEqual(nextOnSavedPages(from: 10, movement: .down, page: 2), 10)
    }

    func testPackedPagesPreserveColumnAtPageBoundaries() {
        let context = GridNavigationContext(
            currentPage: 1, itemsPerPage: 8, columns: 4, itemCount: 18, isRightToLeft: false
        )
        XCTAssertEqual(GridSelectionNavigator.nextIndex(from: 9, movement: .up, context: context), 5)
        XCTAssertEqual(GridSelectionNavigator.nextIndex(from: 13, movement: .down, context: context), 17)
        XCTAssertEqual(GridSelectionNavigator.nextIndex(from: 15, movement: .down, context: context), 17)
    }

    func testEmptyCatalogAndInvalidPageBoundsHaveNoSelection() {
        for page in [-1, 3] {
            XCTAssertNil(nextOnSavedPages(from: nil, movement: .right, page: page))
        }
        XCTAssertNil(GridSelectionNavigator.nextIndex(
            from: nil, movement: .right,
            context: GridNavigationContext(
                currentPage: 0, itemsPerPage: 12, columns: 4, itemCount: 0, isRightToLeft: false
            )
        ))
    }

    func testInconsistentSavedPageRangesHaveNoSelection() {
        for ranges in [[0 ..< 5, 6 ..< 14], [0 ..< 15], [0 ..< 6], []] {
            XCTAssertNil(GridSelectionNavigator.nextIndex(
                from: nil, movement: .right,
                context: GridNavigationContext(
                    currentPage: 0, itemsPerPage: 12, columns: 4, itemCount: 14, isRightToLeft: false,
                    pageRanges: ranges
                )
            ))
        }
    }

    private func nextOnSavedPages(
        from index: Int?, movement: GridNavigationMovement, page: Int = 0, isRightToLeft: Bool = false
    ) -> Int? {
        GridSelectionNavigator.nextIndex(
            from: index, movement: movement,
            context: GridNavigationContext(
                currentPage: page, itemsPerPage: 12, columns: 4, itemCount: 14, isRightToLeft: isRightToLeft,
                pageRanges: [0 ..< 6, 6 ..< 6, 6 ..< 14]
            )
        )
    }

    private func next(from index: Int, movement: GridNavigationMovement, isRightToLeft: Bool = false) -> Int? {
        GridSelectionNavigator.nextIndex(
            from: index, movement: movement,
            context: GridNavigationContext(
                currentPage: 0, itemsPerPage: 20, columns: 4, itemCount: 20, isRightToLeft: isRightToLeft
            )
        )
    }
}
