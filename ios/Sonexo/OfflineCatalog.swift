import Foundation

struct CatalogAlbum: Decodable, Identifiable, Sendable {
    let title, artist, url: String
    let year: Int
    let tracks: [String]
    let durations: [String]?
    let tempos: [Int]?
    let tags: [String]?
    var id: String { url }

    func metadata(at index: Int) -> String {
        var fields: [String] = []
        if let durations, durations.indices.contains(index) { fields.append(durations[index]) }
        if let tempos, tempos.indices.contains(index), tempos[index] > 0 { fields.append("\(tempos[index]) BPM") }
        return fields.joined(separator: "  ·  ")
    }
}

// A single copy serves subsequent sheet presentations. Decode and sort on the
// actor's executor, then build the search index only when someone types.
actor OfflineCatalog {
    static let shared = OfflineCatalog(url: Bundle.main.url(forResource: "catalog", withExtension: "json"))

    enum Page: Sendable {
        case unavailable
        case albums([CatalogAlbum], trackCount: Int)
        case matches([(CatalogAlbum, [Int])])
    }

    private let url: URL?
    private lazy var albums: [CatalogAlbum] = {
        guard let url, let data = try? Data(contentsOf: url),
              let items = try? JSONDecoder().decode([CatalogAlbum].self, from: data) else { return [] }
        return items.sorted { $0.artist.localizedStandardCompare($1.artist) == .orderedAscending }
    }()
    private lazy var trackCount = albums.reduce(0) { $0 + $1.tracks.count }
    private lazy var index = albums.map { album in
        (header: "\(album.artist) \(album.title)", tracks: album.tracks.joined(separator: " "))
    }

    init(url: URL?) {
        self.url = url
    }

    func page(for query: String) -> Page {
        guard !albums.isEmpty else { return .unavailable }
        let terms = query.split(whereSeparator: \.isWhitespace).map(String.init)
        guard !terms.isEmpty else { return .albums(albums, trackCount: trackCount) }

        return .matches(zip(albums, index).compactMap { album, text in
            // A term in the artist or album covers every track. A term missing
            // from the remaining titles rules out the whole album in one pass.
            let remaining = terms.filter { !text.header.localizedStandardContains($0) }
            if remaining.isEmpty { return (album, Array(album.tracks.indices)) }
            guard remaining.allSatisfy({ text.tracks.localizedStandardContains($0) }) else { return nil }
            let indices = album.tracks.indices.filter { i in
                remaining.allSatisfy { album.tracks[i].localizedStandardContains($0) }
            }
            return indices.isEmpty ? nil : (album, indices)
        })
    }
}
