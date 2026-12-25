import Foundation
import Combine

struct CarSong: Codable, Hashable, Sendable {
    let title: String
    let artist: String
    let album: String?
    let storeID: String?

    var valid: Bool {
        let labels = [title, artist] + (album.map { [$0] } ?? [])
        return labels.allSatisfy {
            !$0.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && $0.utf16.count <= 200 &&
            !$0.contains("://") && $0.rangeOfCharacter(from: .controlCharacters) == nil
        } && (storeID.map { $0.wholeMatch(of: #/[1-9][0-9]{0,14}/#) != nil } ?? true)
    }
}

struct CarSnapshot: Codable, Equatable, Sendable {
    var map: [CarSong] = []
    var orbit: [CarSong] = []
    var queue: [CarSong] = []

    static func decode(_ data: Data) -> Self? {
        guard data.count <= 300_000, let snapshot = try? JSONDecoder().decode(Self.self, from: data),
              [snapshot.map, snapshot.orbit, snapshot.queue].allSatisfy({
                  $0.count <= 40 && $0.allSatisfy(\.valid)
              }) else { return nil }
        return snapshot
    }
}

// Keep the phone session in memory. Only an explicit opt-in permits a copy
// between launches. The cache is not backed up and can be purged by iOS.
@MainActor
final class CarLibrary: ObservableObject {
    static let shared = CarLibrary(defaults: .standard, file: URL.cachesDirectory.appending(path: "carplay-v1.json"))
    @Published private(set) var snapshot = CarSnapshot()
    private let file: URL
    private let defaults: UserDefaults
    private var remember: Bool
    private var preference: AnyCancellable?
    weak var phone: CarPhone?

    init(defaults: UserDefaults, file: URL) {
        self.defaults = defaults
        self.file = file
        remember = defaults.bool(forKey: "carPlayRemember")
        if remember, let data = try? Data(contentsOf: file), let saved = CarSnapshot.decode(data) {
            snapshot = saved
        } else {
            try? FileManager.default.removeItem(at: file)
        }
        preference = NotificationCenter.default.publisher(for: UserDefaults.didChangeNotification, object: defaults)
            .receive(on: DispatchQueue.main).sink { [weak self] _ in self?.syncPreference() }
    }

    func syncPreference() {
        let enabled = defaults.bool(forKey: "carPlayRemember")
        guard enabled != remember else { return }
        remember = enabled
        persist()
        if remember { phone?.requestCarSnapshot() }
    }

    func update(_ next: CarSnapshot) {
        guard snapshot != next else { return }
        snapshot = next
        persist()
    }

    private func persist() {
        if remember && snapshot != CarSnapshot() {
            do {
                let data = try JSONEncoder().encode(snapshot)
                try data.write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
                return
            } catch {
                NSLog("Unable to save the CarPlay library.")
            }
        }
        try? FileManager.default.removeItem(at: file)
    }
}

@MainActor protocol CarPhone: AnyObject {
    func requestCarSnapshot()
    func pauseWebPlayback()
}

struct CarCollection: Sendable {
    let title: String
    let subtitle: String?
    let songs: [CarSong]
    var genreSymbol: String? = nil
}

struct CarCatalog: Sendable {
    let maps: [CarCollection]
    let albums: [CarCollection]
    let artists: [CarCollection]
    let genres: [CarCollection]

    static func load() async -> Self {
        let page = await OfflineCatalog.shared.page(for: "")
        let source: [CatalogAlbum]
        if case let .albums(albums, _) = page { source = albums } else { source = [] }
        func resource(_ name: String) -> Data? {
            Bundle.main.url(forResource: name, withExtension: "json").flatMap { try? Data(contentsOf: $0) }
        }
        return Self(albums: source, maps: resource("AffinityMaps"), genres: resource("CarGenres"))
    }

    init(albums source: [CatalogAlbum], maps data: Data?, genres genreData: Data?) {
        let routes = data.flatMap { try? JSONDecoder().decode([[CarSong]].self, from: $0) } ?? []
        maps = routes.compactMap { songs in
            guard let first = songs.first, songs.allSatisfy(\.valid) else { return nil }
            return CarCollection(title: first.title, subtitle: first.artist, songs: songs)
        }
        albums = source.map { album in
            CarCollection(title: album.title, subtitle: album.artist, songs: album.tracks.map {
                CarSong(title: $0, artist: album.artist, album: album.title, storeID: nil)
            })
        }
        let byArtist = Dictionary(grouping: albums) { $0.subtitle ?? "" }
        artists = byArtist.keys.sorted { $0.localizedStandardCompare($1) == .orderedAscending }.map { name in
            CarCollection(title: name, subtitle: nil, songs: byArtist[name, default: []].flatMap(\.songs))
        }
        // Each list starts with one song per album before returning to the
        // same album. Instrument and mood tags are not genres.
        // Associate the symbol with the catalog tag before localizing the row.
        let styles = [
            ("bachata", "guitars.fill"), ("reguetón", "metronome.fill"),
            ("pop latino", "star.fill"), ("synth pop", "pianokeys"),
            ("indie pop", "camera.macro"), ("rock alternativo", "bolt.fill"),
            ("electrónica", "cpu.fill"), ("dance pop", "sparkles"),
            ("hip hop", "music.mic"), ("r&b", "headphones"),
            ("funk", "hifispeaker.fill"), ("disco", "opticaldisc.fill"),
            ("merengue", "figure.dance"), ("metalcore", "flame.fill")
        ]
        let membership = genreData.flatMap { try? JSONDecoder().decode([String: [String: [Int]]].self, from: $0) } ?? [:]
        let indexed = zip(source, albums)
        genres = styles.compactMap { style, symbol in
            let discs = indexed.compactMap { album, disc -> [CarSong]? in
                guard let indices = membership[style]?[album.id],
                      indices.allSatisfy(disc.songs.indices.contains) else { return nil }
                return indices.map { disc.songs[$0] }
            }
            let songs = (0..<(discs.map(\.count).max() ?? 0)).flatMap { index in
                discs.compactMap { $0.indices.contains(index) ? $0[index] : nil }
            }
            guard !songs.isEmpty else { return nil }
            return CarCollection(title: style == "r&b" ? "R&B" : style.capitalized, subtitle: nil,
                                 songs: songs, genreSymbol: symbol)
        }
    }
}
