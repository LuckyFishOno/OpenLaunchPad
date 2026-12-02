import AppCore

/// Keeps first-page folder contents ahead of later work and deduplicates by identity.
struct IconWarmPlan {
    let firstPageFolderContents: [ApplicationRecord]
    let remaining: [ApplicationRecord]

    static func make(pages: [[ResolvedLaunchpadItem]], applications: [ApplicationRecord]) -> IconWarmPlan {
        var seen: Set<ApplicationIdentity> = []
        let firstPage = pages.first ?? []
        let folderChildren = firstPage.flatMap { item -> [ApplicationRecord] in
            guard case let .folder(folder) = item else {
                return []
            }
            return folder.applications
        }
        let firstPageFolderContents = folderChildren.filter { seen.insert($0.id).inserted }
        let standalone = firstPage.compactMap { item -> ApplicationRecord? in
            guard case let .application(application) = item else {
                return nil
            }
            return application
        }
        let laterPages = pages.dropFirst().flatMap { page in
            page.flatMap { item -> [ApplicationRecord] in
                switch item {
                case let .application(application): [application]
                case let .folder(folder): folder.applications
                }
            }
        }
        let remaining = (standalone + laterPages + applications).filter { seen.insert($0.id).inserted }
        return IconWarmPlan(firstPageFolderContents: firstPageFolderContents, remaining: remaining)
    }
}
