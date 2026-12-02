import AppCore
import Foundation
import XCTest

final class LauncherLayoutFileIOTests: XCTestCase {
    func testAtomicFileIOCreatesParentAndRoundTripsData() throws {
        let root = FileManager.default.temporaryDirectory.appendingPathComponent(
            "OpenLaunchPadLayoutStore-\(UUID().uuidString)", isDirectory: true
        )
        let url = root.appendingPathComponent("Nested/Layout.json")
        defer { try? FileManager.default.removeItem(at: root) }
        let fileIO = AtomicLauncherLayoutFileIO()
        let expected = Data("layout".utf8)

        try fileIO.writeDataAtomically(expected, to: url)

        XCTAssertEqual(try fileIO.readData(at: url), expected)
    }
}
