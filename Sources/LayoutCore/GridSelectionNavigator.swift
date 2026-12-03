public enum GridNavigationMovement: Equatable, Sendable {
    case left
    case right
    case up
    case down
}

/// Page geometry and catalog bounds used by one keyboard navigation step.
public struct GridNavigationContext: Equatable, Sendable {
    public let currentPage: Int
    public let itemsPerPage: Int
    public let columns: Int
    public let itemCount: Int
    public let isRightToLeft: Bool
    public let pageRanges: [Range<Int>]?

    /// Supply contiguous flat ranges for saved pages, including empty pages.
    /// Omit them for packed grids such as search results and folder contents.
    public init(
        currentPage: Int, itemsPerPage: Int, columns: Int, itemCount: Int, isRightToLeft: Bool,
        pageRanges: [Range<Int>]? = nil
    ) {
        self.currentPage = currentPage
        self.itemsPerPage = itemsPerPage
        self.columns = columns
        self.itemCount = itemCount
        self.isRightToLeft = isRightToLeft
        self.pageRanges = pageRanges
    }
}

/// Deterministic keyboard navigation for paged launcher grids.
///
/// The controller passes visual directions here. Horizontal movement is
/// mirrored for right-to-left layouts, while an empty selection begins at the
/// first item on the page that is currently visible. Vertical movement uses
/// page-local rows and preserves the column when crossing to a populated page.
public enum GridSelectionNavigator {
    public static func nextIndex(
        from currentIndex: Int?, movement: GridNavigationMovement, context: GridNavigationContext
    ) -> Int? {
        guard context.itemCount > 0, context.itemsPerPage > 0, context.columns > 0,
              let ranges = pageRanges(in: context), ranges.indices.contains(context.currentPage)
        else {
            return nil
        }
        let range = ranges[context.currentPage]
        guard !range.isEmpty else {
            return nil
        }

        guard let currentIndex, range.contains(currentIndex) else {
            return range.lowerBound
        }

        let delta = delta(for: movement, context: context)
        let localIndex = currentIndex - range.lowerBound
        let crossesPage = switch movement {
        case .left, .right: !(0 ..< range.count).contains(localIndex + delta)
        case .up: localIndex < context.columns
        case .down: localIndex / context.columns == (range.count - 1) / context.columns
        }
        guard crossesPage else {
            return range.lowerBound + min(max(localIndex + delta, 0), range.count - 1)
        }
        return indexAcrossPages(
            from: localIndex, movement: movement, direction: delta > 0 ? 1 : -1,
            ranges: ranges, context: context
        )
    }

    private static func delta(for movement: GridNavigationMovement, context: GridNavigationContext) -> Int {
        switch movement {
        case .left: context.isRightToLeft ? 1 : -1
        case .right: context.isRightToLeft ? -1 : 1
        case .up: -context.columns
        case .down: context.columns
        }
    }

    private static func pageRanges(in context: GridNavigationContext) -> [Range<Int>]? {
        guard let ranges = context.pageRanges else {
            return stride(from: 0, to: context.itemCount, by: context.itemsPerPage).map { start in
                start ..< start + min(context.itemsPerPage, context.itemCount - start)
            }
        }
        var boundary = 0
        for range in ranges {
            guard range.lowerBound == boundary, range.upperBound <= context.itemCount,
                  range.count <= context.itemsPerPage
            else {
                return nil
            }
            boundary = range.upperBound
        }
        return boundary == context.itemCount ? ranges : nil
    }

    private static func indexAcrossPages(
        from localIndex: Int, movement: GridNavigationMovement, direction: Int,
        ranges: [Range<Int>], context: GridNavigationContext
    ) -> Int {
        let end = direction > 0 ? ranges.count : -1
        let destination = stride(from: context.currentPage + direction, to: end, by: direction)
            .lazy.map { ranges[$0] }.first { !$0.isEmpty }
        // At the first or last populated page the selection stays where it is,
        // rather than sliding sideways along the edge row.
        guard let destination else {
            return ranges[context.currentPage].lowerBound + localIndex
        }

        let column = localIndex % context.columns
        let destinationIndex = switch movement {
        case .left, .right: direction > 0 ? 0 : destination.count - 1
        case .up: min((destination.count - 1) / context.columns * context.columns + column, destination.count - 1)
        case .down: min(column, destination.count - 1)
        }
        return destination.lowerBound + destinationIndex
    }
}
