// Compile from app/ with the four Swift sources listed in docs/README.md.
import Foundation
#if canImport(AppKit)
import AppKit
#endif

@main
struct CarChecks {
    @MainActor static func main() async throws {
        let decoder = JSONDecoder()
        let albums = try decoder.decode([CatalogAlbum].self, from: Data(contentsOf: URL(fileURLWithPath: "src/data/catalog.json")))
        let maps = try Data(contentsOf: URL(fileURLWithPath: "ios/Sonexo/AffinityMaps.json"))
        let genres = try Data(contentsOf: URL(fileURLWithPath: "ios/Sonexo/CarGenres.json"))
        let catalog = CarCatalog(albums: albums.reversed(), maps: maps, genres: genres)
        precondition(catalog.maps.count == 12 && catalog.maps.allSatisfy { $0.songs.count == 9 })
        let songs = catalog.albums.flatMap(\.songs)
        precondition(songs.count == albums.reduce(0) { $0 + $1.tracks.count })
        precondition(songs.allSatisfy { $0.valid && $0.storeID == nil })
        try await checkMusicLinks(songs + catalog.maps.flatMap(\.songs))
        precondition(Set(songs) == Set(catalog.artists.flatMap(\.songs)))
        let symbols = catalog.genres.compactMap(\.genreSymbol)
        precondition(catalog.genres.count == 14 && Set(symbols).count == catalog.genres.count)
        precondition(!symbols.contains("opticaldisc"))
        precondition((catalog.albums + catalog.artists + catalog.maps).allSatisfy { $0.genreSymbol == nil })
        precondition(catalog.genres.first { $0.title == "Bachata" }?.genreSymbol == "guitars.fill")
        precondition(catalog.genres.first { $0.title == "R&B" }?.genreSymbol == "headphones")
        #if canImport(AppKit)
        for symbol in symbols + ["opticaldisc"] {
            precondition(NSImage(systemSymbolName: symbol, accessibilityDescription: nil) != nil,
                         "Missing CarPlay symbol \(symbol)")
        }
        #endif
        let bachata = catalog.genres.first { $0.title == "Bachata" }!.songs
        precondition(bachata.contains { $0.title == "Obsesión" })
        precondition(Set(bachata.prefix(4).map(\.album)).count == 4)
        precondition(bachata.filter { $0.album == "MOTOMAMI" }.map(\.title) == ["LA FAMA"])
        precondition(!bachata.contains { $0.title == "La Bilirrubina" })
        let rb = catalog.genres.first { $0.title == "R&B" }!.songs
        precondition(rb.count == 30 && rb.allSatisfy { $0.artist == "The Weeknd" })
        precondition(Set(rb.prefix(2).map(\.album)).count == 2)
        let missing = CarCatalog(albums: albums, maps: nil, genres: nil)
        precondition(missing.maps.isEmpty && missing.genres.isEmpty && missing.albums.count == albums.count)
        let short = Array(songs.prefix(3))
        let snapshot = CarSnapshot(map: short, orbit: short, queue: short)
        let encoder = JSONEncoder()
        let valid = try encoder.encode(snapshot)
        precondition(CarSnapshot.decode(valid) == snapshot)
        let excess = try encoder.encode(CarSnapshot(queue: Array(songs.prefix(41))))
        precondition(CarSnapshot.decode(excess) == nil)
        precondition(CarSnapshot.decode(Data(repeating: 1, count: 300_001)) == nil)
        precondition(CarSnapshot.decode(Data("null".utf8)) == nil)
        for title in ["", "  ", "https://example.test", "a\nb", String(repeating: "x", count: 201)] {
            precondition(!CarSong(title: title, artist: "A", album: nil, storeID: nil).valid)
        }
        for id in ["", "-1", "0", "0123", "1.1", "1e5", "1234567890123456", "https://example.test"] {
            precondition(!CarSong(title: "T", artist: "A", album: nil, storeID: id).valid)
        }

        let name = "SonexoCarTests-" + UUID().uuidString
        let defaults = UserDefaults(suiteName: name)!
        let file = FileManager.default.temporaryDirectory.appending(path: name)
        defer {
            defaults.removePersistentDomain(forName: name)
            try? FileManager.default.removeItem(at: file)
        }
        func stored() -> Bool { FileManager.default.fileExists(atPath: file.path) }
        func session() -> CarLibrary { CarLibrary(defaults: defaults, file: file) }
        let library = session()
        library.update(snapshot)
        precondition(!stored() && session().snapshot == CarSnapshot())
        defaults.set(true, forKey: "carPlayRemember")
        library.syncPreference()
        precondition(stored() && session().snapshot == snapshot)
        library.update(CarSnapshot())
        precondition(!stored() && session().snapshot == CarSnapshot())
        library.update(snapshot)
        defaults.set(false, forKey: "carPlayRemember")
        library.syncPreference()
        precondition(!stored() && library.snapshot == snapshot)
        defaults.set(true, forKey: "carPlayRemember")
        try excess.write(to: file)
        precondition(session().snapshot == CarSnapshot() && !stored())
        print("CarPlay checks passed for \(catalog.maps.count) maps, \(songs.count) songs, \(catalog.artists.count) artists and \(catalog.genres.count) genres, snapshot validation, opt-in and deletion.")
    }

    @MainActor private static func checkMusicLinks(_ songs: [CarSong]) async throws {
        let data = try Data(contentsOf: URL(fileURLWithPath: "ios/Sonexo/CarMusicLinks.json"))
        let links = CarMusicLinks(data: data)
        for song in songs {
            let link = links.link(for: song)!
            precondition(!link.isSearch)
            precondition(CarSource.ask.selection(for: link) == .ask)
            precondition(CarSource.sonexo.selection(for: link) == .sonexo)
            precondition(CarSource.youtubeMusic.selection(for: link) == .youtubeMusic)
            var attempts = 0
            for accepted in [true, false] {
                let result = await link.open { url in
                    attempts += 1
                    precondition(url.absoluteString.wholeMatch(of: #/https://music\.youtube\.com/watch\?v=[a-zA-Z0-9_-]{11}/#) != nil)
                    return accepted
                }
                precondition(accepted == result)
            }
            precondition(attempts == 2)
        }
        let label = "A + B & C"
        let title = "¿Sí? #1 &v=private"
        let unknown = CarSong(title: title, artist: label, album: "Hidden", storeID: "123456789")
        let search = links.link(for: unknown)!
        precondition(search.isSearch && CarSource.youtubeMusic.selection(for: search) == .ask)
        let result = await search.open { url in
            let parts = URLComponents(url: url, resolvingAgainstBaseURL: false)!
            precondition(parts.host == "music.youtube.com" && parts.scheme == "https" && parts.path == "/search")
            precondition(parts.fragment == nil && !url.absoluteString.contains("+"))
            precondition(parts.queryItems == [URLQueryItem(name: "q", value: label + " " + title)])
            return false
        }
        precondition(!result)
        let invalid = CarMusicLinks(data: Data(#"{"A":{"B":"bad&v=00000000000"}}"#.utf8))
        precondition(invalid.link(for: CarSong(title: "B", artist: "A", album: nil, storeID: nil))?.isSearch == true)
        precondition(CarMusicLinks(data: nil).link(for: songs[0])?.isSearch == true)
        precondition(links.link(for: CarSong(title: "https://example.com", artist: label, album: nil, storeID: nil)) == nil)
        let cancelled = Task { @MainActor in
            await search.open { _ in preconditionFailure("A cancelled request must not launch another app") }
        }
        cancelled.cancel()
        let opened = await cancelled.value
        precondition(!opened)
        print("CarPlay link checks passed for \(songs.count) rows, confirmation, cancellation, success and refusal using a local test opener.")
    }
}
