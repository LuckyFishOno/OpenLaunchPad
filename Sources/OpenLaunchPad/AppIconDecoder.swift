import AppKit

enum AppIconDecoder {
    static func decode(path: String, pixelSize: Int) -> CGImage? {
        guard !Task.isCancelled else {
            return nil
        }

        return autoreleasepool {
            guard let image = NSWorkspace.shared.icon(forFile: path).copy() as? NSImage, !Task.isCancelled else {
                return nil
            }

            var proposedRect = CGRect(x: 0, y: 0, width: pixelSize, height: pixelSize)
            let decodedImage = image.cgImage(forProposedRect: &proposedRect, context: nil, hints: nil)
            return Task.isCancelled ? nil : decodedImage
        }
    }

    /// Returns a predictable RGBA8 bitmap whose dimensions are exactly what
    /// the launcher will display. This is used only for the small pinned cache.
    static func decodeExact(path: String, pixelSize: Int) -> CGImage? {
        guard pixelSize > 0, !Task.isCancelled else {
            return nil
        }
        guard let source = decode(path: path, pixelSize: pixelSize) else {
            return nil
        }
        guard !Task.isCancelled else {
            return nil
        }

        if source.width == pixelSize, source.height == pixelSize {
            return source
        }

        let colorSpace = CGColorSpaceCreateDeviceRGB()
        let bitmapInfo = CGBitmapInfo.byteOrder32Big.rawValue | CGImageAlphaInfo.premultipliedLast.rawValue
        guard
            let context = CGContext(
                data: nil, width: pixelSize, height: pixelSize, bitsPerComponent: 8, bytesPerRow: pixelSize * 4,
                space: colorSpace, bitmapInfo: bitmapInfo
            )
        else {
            return source
        }

        context.interpolationQuality = .high
        context.setBlendMode(.copy)
        context.draw(source, in: CGRect(x: 0, y: 0, width: pixelSize, height: pixelSize))
        return Task.isCancelled ? nil : context.makeImage()
    }
}
