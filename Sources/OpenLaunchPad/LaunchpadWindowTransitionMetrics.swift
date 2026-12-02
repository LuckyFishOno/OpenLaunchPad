import QuartzCore

enum LaunchpadWindowTransitionMetrics {
    // The clean second opening in the supplied 58 fps recording reaches
    // the fully-resolved launcher in roughly 13 frames:
    //
    //     13 / 58 = 0.2241 s
    //
    // Give the closing transition a longer interval for app launches.
    static let openDuration: CFTimeInterval = 13.0 / 58.0
    static let closeDuration: CFTimeInterval = 0.27

    // For a rapid reversal we still need enough compositor time to avoid
    // creating a one-frame discontinuity.
    static let minimumReversalDuration: CFTimeInterval = 2.0 / 58.0

    static let opacityAnimationKey = "OpenLaunchPad.nativeWindowVisibility"

    static let spatialAnimationKey = "OpenLaunchPad.nativeRadialMotion"

    // A restrained overscan is enough to make edge items visibly travel
    // farther than center items without cropping the final resting layout.
    static let dispersedScale: CGFloat = 1.085

    // Measured visual progression from the supplied native reference.
    // Each value represents the launcher-visible fraction at one
    // equally-spaced point in the 13-frame transition.
    static let openOpacityCurve: [Float] = [
        0.000, 0.064, 0.108, 0.161, 0.223, 0.293, 0.364, 0.447, 0.534, 0.621, 0.713, 0.818, 0.940, 1.000,
    ]

    static let closeOpacityCurve: [Float] = [
        1.000, 0.702, 0.614, 0.525, 0.443, 0.364, 0.294, 0.232, 0.171, 0.117, 0.077, 0.039, 0.014, 0.000,
    ]
}
