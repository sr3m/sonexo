import Foundation

enum CarSource: String, CaseIterable {
    case ask, youtubeMusic, sonexo

    static let key = "carPlaySource"
    static var selected: Self {
        get { UserDefaults.standard.string(forKey: key).flatMap(Self.init(rawValue:)) ?? .ask }
        set { UserDefaults.standard.set(newValue.rawValue, forKey: key) }
    }

    func selection(for link: CarMusicLink?) -> Self {
        // A search sends the artist and title. Always ask before doing this,
        // even when the listener opted into opening known tracks in one tap.
        if self == .youtubeMusic && link?.isSearch != false { return .ask }
        return self
    }
}

// Keep the destination under native control. A snapshot from the web can
// describe a song, but cannot supply a URL, query string or video identifier.
struct CarMusicLink: Sendable {
    fileprivate let url: URL
    let isSearch: Bool

    @MainActor func open(using opener: (URL) async -> Bool) async -> Bool {
        guard !Task.isCancelled else { return false }
        return await opener(url)
    }
}

struct CarMusicLinks: Sendable {
    private let tracks: [String: [String: String]]

    static let bundled = CarMusicLinks(data: Bundle.main.url(forResource: "CarMusicLinks", withExtension: "json")
        .flatMap { try? Data(contentsOf: $0) })

    init(data: Data?) {
        tracks = data.flatMap { try? JSONDecoder().decode([String: [String: String]].self, from: $0) } ?? [:]
    }

    func link(for song: CarSong) -> CarMusicLink? {
        guard song.valid else { return nil }
        if let id = tracks[song.artist]?[song.title],
           let url = Navigation.YouTubeApp.music.watchURL(videoID: id) {
            return CarMusicLink(url: url, isSearch: false)
        }
        var parts = URLComponents()
        parts.scheme = "https"
        parts.host = "music.youtube.com"
        parts.path = "/search"
        parts.queryItems = [URLQueryItem(name: "q", value: song.artist + " " + song.title)]
        // Avoid interpreting a literal plus as a space in form decoders.
        parts.percentEncodedQuery = parts.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%2B")
        return parts.url.map { CarMusicLink(url: $0, isSearch: true) }
    }
}
