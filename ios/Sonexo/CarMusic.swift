import MusicKit
import SwiftUI

// CarPlay may be the first connected scene. Only the iPhone sheet asks for
// permission, and only a track selection starts MusicKit or changes the queue.
@MainActor
enum CarMusic {
    private static var player: ApplicationMusicPlayer { .shared }
    private static var filling: Task<Void, Never>?
    private static var starting = false

    static var isPlaying: Bool {
        MusicAuthorization.currentStatus == .authorized && player.state.playbackStatus == .playing
    }

    static var hasQueue: Bool {
        MusicAuthorization.currentStatus == .authorized && !player.queue.entries.isEmpty
    }

    private enum Failure: LocalizedError {
        case permission, downloadsOnly, unavailable, service, playback
        var errorDescription: String? {
            switch self {
            case .permission:
                localized("Cuando estaciones, autoriza Música en Más opciones → CarPlay.",
                          "When parked, allow Music access in More options → CarPlay.")
            case .downloadsOnly:
                localized("Esta canción requiere una descarga en Música o una suscripción a Apple Music.",
                          "This song needs a download in Music or an Apple Music subscription.")
            case .unavailable:
                localized("Esta canción no está disponible.", "This song is unavailable.")
            case .service:
                localized("No se pudo consultar Apple Music. Revisa la conexión.",
                          "Couldn’t reach Apple Music. Check your connection.")
            case .playback:
                localized("No se pudo iniciar la reproducción.", "Couldn’t start playback.")
            }
        }
    }

    static func play(_ songs: [CarSong], startingAt index: Int) async throws {
        try Task.checkCancellation()
        guard MusicAuthorization.currentStatus == .authorized else { throw Failure.permission }
        guard songs.indices.contains(index) else { throw Failure.unavailable }
        let selection = Array(songs[index...].prefix(20))
        var resolver = Resolver(selection: selection)
        let first: Song
        do {
            first = try await resolver.song(for: songs[index])
        } catch {
            try Task.checkCancellation()
            throw error as? Failure ?? Failure.service
        }
        try await start(.init(for: [first]))

        // Never delay the selected song while looking up the rest of the list.
        // A new queue cancels these lookups before it replaces the old entries.
        filling = Task {
            var seen: Set<MusicItemID> = [first.id]
            for item in selection.dropFirst() {
                guard !Task.isCancelled, MusicAuthorization.currentStatus == .authorized else { return }
                guard let song = try? await resolver.song(for: item),
                      !Task.isCancelled, seen.insert(song.id).inserted else { continue }
                player.queue.entries.append(.init(song))
            }
        }
    }

    static func playEntry(id: String) async throws {
        guard hasQueue, let entry = player.queue.entries.first(where: { $0.id == id }) else {
            throw Failure.unavailable
        }
        try await start(.init(player.queue.entries, startingAt: entry), replacing: false)
    }

    private static func start(_ queue: ApplicationMusicPlayer.Queue, replacing: Bool = true) async throws {
        try Task.checkCancellation()
        guard MusicAuthorization.currentStatus == .authorized else { throw Failure.permission }
        guard !starting else { throw Failure.playback }
        starting = true
        defer { starting = false }
        if replacing { filling?.cancel() }
        let previous = ApplicationMusicPlayer.Queue(player.queue.entries, startingAt: player.queue.currentEntry)
        let elapsed = player.playbackTime
        let wasPlaying = player.state.playbackStatus == .playing
        player.queue = queue
        do {
            try await player.play()
            try Task.checkCancellation()
        } catch {
            player.stop()
            player.queue = previous
            if !previous.entries.isEmpty {
                player.playbackTime = elapsed
                if wasPlaying { try? await player.play() }
            }
            try Task.checkCancellation()
            throw Failure.playback
        }
    }

    private struct Resolver {
        let selection: [CarSong]
        var canStream: Bool?
        var catalog: [Song]?
        var albums: [String: [Song]]?
        var searchesLeft = 9

        mutating func song(for item: CarSong) async throws -> Song {
            var local = MusicLibraryRequest<Song>()
            local.includeOnlyDownloadedContent = true
            local.filter(matching: \.title, contains: item.title)
            local.limit = 25
            if let response = try? await local.response(), let song = match(item, in: response.items) {
                return song
            }
            try Task.checkCancellation()
            if canStream == nil {
                canStream = try? await MusicSubscription.current.canPlayCatalogContent
                guard canStream != nil else {
                    canStream = false
                    throw Failure.service
                }
            }
            guard canStream == true else { throw Failure.downloadsOnly }
            try Task.checkCancellation()
            if item.storeID != nil {
                if catalog == nil {
                    let ids = selection.compactMap { $0.storeID.map { MusicItemID($0) } }
                    let request = MusicCatalogResourceRequest<Song>(matching: \.id, memberOf: ids)
                    catalog = (try? await request.response()).map { Array($0.items) } ?? []
                }
                if let song = match(item, in: catalog ?? []) { return song }
            } else if let album = item.album {
                if albums == nil { albums = await bundledAlbums() }
                if let songs = albums?[album], let song = match(item, in: songs) { return song }
            }
            try Task.checkCancellation()
            guard searchesLeft > 0 else { throw Failure.unavailable }
            searchesLeft -= 1
            var search = MusicCatalogSearchRequest(term: "\(item.title) \(item.artist)", types: [Song.self])
            search.limit = 15
            let results = try await search.response()
            guard let song = match(item, in: results.songs) else { throw Failure.unavailable }
            return song
        }

        // The bundled catalog identifies albums. A whole map can fit in one
        // request, with no per-song search or web token.
        private func bundledAlbums() async -> [String: [Song]] {
            guard case let .albums(source, _) = await OfflineCatalog.shared.page(for: "") else { return [:] }
            let ids = source.compactMap { album -> MusicItemID? in
                guard selection.contains(where: { $0.album == album.title && $0.artist == album.artist }),
                      let url = URL(string: album.url), url.host == "music.apple.com",
                      Int(url.lastPathComponent) != nil else { return nil }
                return MusicItemID(url.lastPathComponent)
            }
            guard !ids.isEmpty, !Task.isCancelled else { return [:] }
            var request = MusicCatalogResourceRequest<Album>(matching: \.id, memberOf: ids)
            request.properties = [.tracks]
            guard let response = try? await request.response() else { return [:] }
            var result: [String: [Song]] = [:]
            for album in response.items {
                guard let tracks = album.tracks else { continue }
                for case let .song(song) in tracks { result[album.title, default: []].append(song) }
            }
            return result
        }

        // Even IDs must match the artist and title. Only an exact album match
        // may add guest credits. Keep edition markers such as "Live" intact.
        private func match(_ item: CarSong, in candidates: some Sequence<Song>) -> Song? {
            func key(_ value: String) -> String {
                value.folding(options: [.caseInsensitive, .diacriticInsensitive], locale: Locale(identifier: "en_US_POSIX"))
                    .components(separatedBy: CharacterSet.alphanumerics.inverted)
                    .filter { !$0.isEmpty }.joined(separator: " ")
            }
            let artist = key(item.artist), title = key(item.title)
            guard !artist.isEmpty, !title.isEmpty else { return nil }
            let album = item.album.map(key)
            let matches = candidates.filter { song in
                guard song.playParameters != nil else { return false }
                let credit = key(song.artistName), name = key(song.title)
                if credit == artist && name == title { return true }
                guard let album, key(song.albumTitle ?? "") == album else { return false }
                let firstArtist = song.artistName.components(separatedBy: " & ").first ?? ""
                return (credit == artist || key(firstArtist) == artist) &&
                       (name == title || name.hasPrefix(title + " feat "))
            }
            if let exact = matches.first(where: { $0.id.rawValue == item.storeID }) { return exact }
            if let album, let same = matches.first(where: { key($0.albumTitle ?? "") == album }) {
                return same
            }
            return matches.first
        }
    }
}

extension CarSource {
    var label: String {
        switch self {
        case .ask: localized("Preguntar en CarPlay", "Ask on CarPlay")
        case .youtubeMusic: "YouTube Music"
        case .sonexo: "Sonexo"
        }
    }
}

struct CarMusicSetup: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    @Environment(\.scenePhase) private var phase
    @AppStorage("carPlayRemember") private var remember = false
    @AppStorage(CarSource.key) private var source: CarSource = .ask
    @State private var status = MusicAuthorization.currentStatus
    @State private var checking = false
    @State private var subscription: MusicSubscription?
    private let coral = Color(red: 1, green: 0.4, blue: 0.47)

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Label(localized("Música en el coche", "Music in the car"), systemImage: "car.fill")
                        .font(.headline).foregroundStyle(coral)
                    Text(localized("Conecta este iPhone a CarPlay y abre Sonexo en la pantalla del coche. Elige una canción en Mapas o Mi Órbita.",
                                   "Connect this iPhone to CarPlay and open Sonexo on your car’s display. Choose a song in Maps or My Orbit."))
                }
                Section {
                    Picker(localized("Al elegir una canción", "When selecting a song"), selection: $source) {
                        ForEach(CarSource.allCases, id: \.self) { choice in
                            Text(choice.label).tag(choice)
                        }
                    }
                    .pickerStyle(.inline)
                } header: {
                    Text(localized("Reproductor", "Player"))
                } footer: {
                    Text(localized("Para usar YouTube Music, instala la app e inicia sesión con Premium. CarPlay intenta abrir la canción allí. YouTube Music decide si empieza a sonar. Si falta el enlace, puedes elegir buscar por artista y título.",
                                   "To use YouTube Music, install the app and sign in with Premium. CarPlay tries to open the song there. YouTube Music decides whether playback starts. If the link is missing, you can choose to search by artist and title."))
                }
                Section {
                    musicAccess
                } header: {
                    Text(localized("Reproducir en Sonexo", "Play in Sonexo"))
                } footer: {
                    Text(localized("Sonexo busca canciones descargadas en Música. Para escuchar el catálogo de Apple Music necesitas una suscripción y conexión a internet.",
                                   "Sonexo looks for downloads in Music. Streaming the Apple Music catalog requires a subscription and an internet connection."))
                }
                Section {
                    Toggle(localized("Recordar en este iPhone", "Remember on this iPhone"), isOn: $remember)
                } header: {
                    Text("CarPlay")
                } footer: {
                    Text(localized("CarPlay puede usar tu sesión actual. Activa esta opción para conservar el último mapa, Mi Órbita y la cola en este iPhone entre sesiones. Al desactivarla se borra la copia local de CarPlay.",
                                   "CarPlay can use your current session. Enable this to keep the latest map, My Orbit and queue on this iPhone between sessions. Turning it off erases the local CarPlay copy."))
                }
            }
            .navigationTitle("CarPlay")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button(localized("Cerrar", "Close")) { dismiss() }
                }
            }
            .task(id: phase) {
                if phase == .active { await refresh() }
            }
        }
        .preferredColorScheme(.dark)
        .tint(coral)
    }

    @ViewBuilder private var musicAccess: some View {
        switch status {
        case .notDetermined:
            Button(localized("Permitir acceso a Música", "Allow Music access")) {
                Task {
                    _ = await MusicAuthorization.request()
                    await refresh()
                }
            }
        case .denied:
            Text(localized("El acceso a Música está desactivado.", "Music access is off."))
            Button(localized("Abrir Ajustes", "Open Settings")) {
                if let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) }
            }
        case .authorized:
            Label(localized("Acceso permitido", "Access allowed"), systemImage: "checkmark.circle.fill")
            if checking {
                ProgressView(localized("Consultando Apple Music…", "Checking Apple Music…"))
            } else if let subscription {
                Text(subscription.canPlayCatalogContent ?
                     localized("Catálogo de Apple Music disponible.", "Apple Music catalog available.") :
                     localized("Puedes escuchar tus descargas de Música.", "You can play your downloads from Music."))
            } else {
                Button(localized("Volver a consultar Apple Music", "Check Apple Music again")) {
                    Task { await refresh() }
                }
            }
        default:
            Text(localized("El acceso a Música está restringido.", "Music access is restricted."))
        }
    }

    @MainActor private func refresh() async {
        status = MusicAuthorization.currentStatus
        guard status == .authorized else { return }
        checking = true
        defer { checking = false }
        subscription = try? await MusicSubscription.current
    }
}
