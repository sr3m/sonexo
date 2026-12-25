import CarPlay
import Combine
import MusicKit

// The audio scene owns templates only. It can launch before any phone scene
// and must install a root synchronously, even with no network or music access.
@MainActor
final class CarPlaySceneDelegate: UIResponder, CPTemplateApplicationSceneDelegate, CPTabBarTemplateDelegate, CPNowPlayingTemplateObserver {
    private var controller: CPInterfaceController?
    private weak var carScene: CPTemplateApplicationScene?
    private var session = 0
    private var catalog: CarCatalog?
    private var catalogTask: Task<Void, Never>?
    private var playback: Task<Void, Never>?
    private var libraryChanges: AnyCancellable?
    private var queueChanges: AnyCancellable?
    private var stateChanges: AnyCancellable?
    private weak var upNext: CPListTemplate?
    private weak var phoneMap: CPListTemplate?
    private let maps = CPListTemplate(title: localized("Mapas", "Maps"), sections: [])
    private let orbit = CPListTemplate(title: localized("Mi Órbita", "My Orbit"), sections: [])
    private let player = CPListTemplate(title: localized("Reproductor", "Player"), sections: [])
    private var snapshot = CarSnapshot()

    func templateApplicationScene(_ scene: CPTemplateApplicationScene, didConnect interfaceController: CPInterfaceController) {
        carScene = scene
        controller = interfaceController
        let tabs = makeTabs()
        interfaceController.setRootTemplate(tabs, animated: false, completion: nil)
        CPNowPlayingTemplate.shared.add(self)
        CPNowPlayingTemplate.shared.upNextTitle = localized("Cola", "Queue")
        libraryChanges = CarLibrary.shared.$snapshot.sink { [weak self] value in
            self?.refresh(value)
        }
        CarLibrary.shared.phone?.requestCarSnapshot()
        catalogTask = Task { [weak self] in
            let result = await CarCatalog.load()
            guard !Task.isCancelled, let self else { return }
            self.catalog = result
            self.refreshMaps()
        }
    }

    func templateApplicationScene(_ scene: CPTemplateApplicationScene,
                                  didDisconnectInterfaceController interfaceController: CPInterfaceController) {
        guard carScene === scene else { return }
        session += 1
        carScene = nil
        catalogTask?.cancel()
        playback?.cancel()
        libraryChanges = nil
        queueChanges = nil
        stateChanges = nil
        CPNowPlayingTemplate.shared.remove(self)
        CPNowPlayingTemplate.shared.isUpNextButtonEnabled = false
        controller = nil
    }

    func tabBarTemplate(_ tabBarTemplate: CPTabBarTemplate, didSelect selectedTemplate: CPTemplate) {
        CarLibrary.shared.phone?.requestCarSnapshot()
        if selectedTemplate === player { refreshPlayer() }
    }

    private func makeTabs() -> CPTabBarTemplate {
        for (list, symbol) in [(maps, "point.3.connected.trianglepath.dotted"),
                               (orbit, "circle.grid.cross"), (player, "play.circle.fill")] {
            list.tabTitle = list.title
            list.tabImage = UIImage(systemName: symbol) ?? UIImage(systemName: "music.note")
        }
        maps.emptyViewTitleVariants = [localized("Abriendo mapas…", "Opening maps…")]
        orbit.emptyViewTitleVariants = [localized("Tu órbita está vacía", "Your orbit is empty")]
        orbit.emptyViewSubtitleVariants = [localized("Guarda canciones o marca Me gusta en Sonexo cuando estaciones.",
                                                     "Save or like songs in Sonexo when parked.")]
        player.emptyViewTitleVariants = [localized("Elige una canción", "Choose a song")]
        player.trailingNavigationBarButtons = [
            CPBarButton(title: localized("Abrir con", "Open with")) { [weak self] _ in self?.chooseSource() }
        ]
        let tabs = CPTabBarTemplate(templates: [maps, orbit, player])
        tabs.delegate = self
        return tabs
    }

    private func chooseSource() {
        guard let controller, controller.presentedTemplate == nil else { return }
        let current = CarSource.selected
        var choices = CarSource.allCases.filter { $0 != current }.map { source in
            CPAlertAction(title: source.label, style: .default) { _ in CarSource.selected = source }
        }
        choices.append(CPAlertAction(title: localized("Cancelar", "Cancel"), style: .cancel) { _ in })
        let sheet = CPActionSheetTemplate(title: localized("Al elegir una canción", "When selecting a song"),
                                          message: current.label, actions: choices)
        controller.presentTemplate(sheet, animated: true) { _, _ in }
    }

    private func refresh(_ value: CarSnapshot) {
        if value == CarSnapshot() && snapshot != value {
            // A logout or account change invalidates any open personal list.
            session += 1
            if controller?.presentedTemplate != nil {
                controller?.dismissTemplate(animated: false) { _, _ in }
            }
            phoneMap?.updateSections([])
            if let phoneMap, controller?.topTemplate === phoneMap {
                controller?.popToRootTemplate(animated: false, completion: nil)
            }
            playback?.cancel()
        }
        snapshot = value
        refreshMaps()
        if let phoneMap { populate(phoneMap, with: value.map, map: true) }
        populate(orbit, with: value.orbit, personal: true)
        refreshPlayer()
    }

    private var icons: [String: UIImage] = [:]

    // CPListItem serializes icons independently of the phone's tint color.
    private func symbol(_ name: String) -> UIImage? {
        if let icon = icons[name] { return icon }
        let config = UIImage.SymbolConfiguration(pointSize: 26, weight: .semibold)
        guard let glyph = UIImage(systemName: name, withConfiguration: config) else { return nil }
        let icon = UIGraphicsImageRenderer(size: CGSize(width: 52, height: 52)).image { _ in
            let colors: [String: UIColor] = ["square.stack.fill": .systemIndigo, "music.mic": .systemPink,
                                             "guitars.fill": .systemTeal]
            (colors[name] ?? UIColor(red: 0.9, green: 0.22, blue: 0.35, alpha: 1)).setFill()
            UIBezierPath(roundedRect: CGRect(x: 0, y: 0, width: 52, height: 52), cornerRadius: 11).fill()
            glyph.withTintColor(.white, renderingMode: .alwaysOriginal)
                .draw(at: CGPoint(x: 26 - glyph.size.width / 2, y: 26 - glyph.size.height / 2))
        }
        icons[name] = icon
        return icon
    }

    private func refreshMaps() {
        var items: [CPListItem] = []
        if let seed = snapshot.map.first {
            let title = localized("Mapa del iPhone", "iPhone map")
            items.append(folder(title, seed.title + " · " + seed.artist, CarArtwork.image(songs: snapshot.map, orbit: false)) { owner in
                let list = CPListTemplate(title: title, sections: [])
                owner.populate(list, with: owner.snapshot.map, map: true)
                owner.phoneMap = list
                owner.push(list)
            })
        }
        if let catalog {
            func category(_ title: String, _ iconName: String, _ groups: [CarCollection], affinity: Bool = false) {
                guard !groups.isEmpty else { return }
                let detail = groups.prefix(2).map(collectionTitle).joined(separator: " · ")
                let icon = symbol(iconName)
                items.append(folder(title, detail, icon) { owner in
                    owner.push(owner.collections(title, groups, affinity: affinity))
                })
            }
            category(localized("Canciones afines", "Song connections"), "point.3.connected.trianglepath.dotted", catalog.maps, affinity: true)
            category(localized("Álbumes", "Albums"), "square.stack.fill", catalog.albums)
            category(localized("Artistas", "Artists"), "music.mic", catalog.artists)
            category(localized("Géneros", "Genres"), "guitars.fill", catalog.genres)
            maps.emptyViewTitleVariants = [localized("Catálogo no disponible", "Catalog unavailable")]
        }
        maps.updateSections(sections(items))
    }

    private func collectionTitle(_ group: CarCollection) -> String {
        let name = group.title
        guard group.genreSymbol != nil else { return name }
        return localized(name, ["Electrónica": "Electronic", "Rock Alternativo": "Alternative Rock",
                                "Pop Latino": "Latin Pop", "Reguetón": "Reggaeton"][name] ?? name)
    }

    private func collections(_ title: String, _ groups: [CarCollection], affinity: Bool) -> CPListTemplate {
        let items = groups.map { group in
            let image = affinity ? CarArtwork.image(songs: group.songs, orbit: false)
                                 : group.genreSymbol.flatMap(symbol) ?? symbol("opticaldisc")
            let name = collectionTitle(group)
            return folder(name, group.subtitle ?? songCount(group.songs.count), image) { owner in
                let list = CPListTemplate(title: name, sections: [])
                owner.populate(list, with: group.songs, map: affinity)
                owner.push(list)
            }
        }
        return CPListTemplate(title: title, sections: sections(items))
    }

    private func folder(_ title: String, _ detail: String, _ image: UIImage?,
                        action: @escaping (CarPlaySceneDelegate) -> Void) -> CPListItem {
        let item = CPListItem(text: title, detailText: detail, image: image)
        item.accessoryType = .disclosureIndicator
        item.handler = { [weak self] _, done in
            if let self { action(self) }
            done()
        }
        return item
    }

    private func sections(_ rows: [CPListItem], heading: String? = nil) -> [CPListSection] {
        rows.isEmpty ? [] : [CPListSection(items: rows, header: heading, sectionIndexTitle: nil)]
    }

    private func songCount(_ n: Int) -> String {
        n == 1 ? localized("1 canción", "1 song") : localized("\(n) canciones", "\(n) songs")
    }

    private func songItems(_ songs: [CarSong], map: Bool = false, personal: Bool = false) -> [CPListItem] {
        let visible = songs.prefix(min(100, CPListTemplate.maximumItemCount))
        return visible.enumerated().map { index, song in
            let highlight = (map && index < 9) || (personal && index < 12)
            let image = highlight ? CarArtwork.image(songs: songs, orbit: personal, index: index) : symbol("music.note")
            let row = CPListItem(text: song.title, detailText: song.artist, image: image)
            row.handler = { [weak self] _, done in
                guard let self else { done(); return }
                self.select(songs, at: index, done: done)
            }
            return row
        }
    }

    private func select(_ songs: [CarSong], at index: Int, done: @escaping () -> Void) {
        guard let controller, controller.presentedTemplate == nil, playback == nil else { done(); return }
        let song = songs[index]
        let link = CarMusicLinks.bundled.link(for: song)
        let play = { try await CarMusic.play(songs, startingAt: index) }
        switch CarSource.selected.selection(for: link) {
        case .sonexo:
            start(done, action: play)
        case .youtubeMusic:
            if let link { openMusic(link, play: play, done: done) } else { done() }
        case .ask:
            var actions: [CPAlertAction] = []
            if let link {
                let title = link.isSearch ? localized("Buscar en YouTube Music", "Search YouTube Music")
                                          : localized("Abrir en YouTube Music", "Open in YouTube Music")
                actions.append(CPAlertAction(title: title, style: .default) { [weak self, session] _ in
                    guard let self, session == self.session else { return }
                    self.openMusic(link, play: play, done: {})
                })
            }
            actions += nativeActions(play)
            let sheet = CPActionSheetTemplate(title: song.title, message: song.artist, actions: actions)
            controller.presentTemplate(sheet, animated: true) { _, _ in done() }
        }
    }

    private func nativeActions(_ play: @escaping () async throws -> Void) -> [CPAlertAction] {
        let native = CPAlertAction(title: localized("Reproducir en Sonexo", "Play in Sonexo"),
                                   style: .default) { [weak self, session] _ in
            guard let self, session == self.session else { return }
            self.start({}, action: play)
        }
        return [native, CPAlertAction(title: localized("Cancelar", "Cancel"), style: .cancel) { _ in }]
    }

    private func openMusic(_ link: CarMusicLink, play: @escaping () async throws -> Void,
                           done: @escaping () -> Void) {
        guard let carScene, playback == nil else { done(); return }
        playback = Task { [weak self] in
            defer { self?.playback = nil; done() }
            let accepted = await link.open { url in
                let options = UIScene.OpenExternalURLOptions()
                options.universalLinksOnly = true
                return await carScene.open(url, options: options)
            }
            // Acceptance only means iOS opened the link. The receiving app
            // owns its own audio session, queue and Now Playing controls.
            guard !accepted, !Task.isCancelled, let self, self.carScene === carScene,
                  let controller = self.controller else { return }
            let alert = CPAlertTemplate(
                titleVariants: [localized("No se pudo abrir YouTube Music en CarPlay.",
                                          "Couldn’t open YouTube Music on CarPlay.")],
                actions: self.nativeActions(play))
            if controller.presentedTemplate is CPActionSheetTemplate {
                _ = try? await controller.dismissTemplate(animated: false)
            }
            guard !Task.isCancelled, controller.presentedTemplate == nil else { return }
            controller.presentTemplate(alert, animated: true) { _, _ in }
        }
    }

    private func populate(_ list: CPListTemplate, with songs: [CarSong], map: Bool = false, personal: Bool = false) {
        #if compiler(>=6.3)
        if #available(iOS 26.4, *), map || personal {
            if let seed = songs.first {
                let image = CarArtwork.image(songs: songs, orbit: personal, size: 152)
                let label = personal ? localized("Mi Órbita", "My Orbit") : seed.title
                let detail = personal ? songCount(songs.count) : seed.artist
                list.listHeader = CPListTemplateDetailsHeader(thumbnail: CPThumbnailImage(image: image),
                                                              title: label, subtitle: detail, actionButtons: [])
            } else {
                list.listHeader = nil
            }
        }
        #endif
        list.updateSections(sections(songItems(songs, map: map, personal: personal)))
    }

    // MusicKit owns the media session and transport buttons. Avoid assigning
    // additional remote-command targets that would skip two tracks per press.
    private func refreshPlayer() {
        player.emptyViewSubtitleVariants = [localized("Explora Mapas o Mi Órbita.", "Explore Maps or My Orbit.")]
        let hasQueue = CarMusic.hasQueue
        var content: [CPListSection] = []
        if hasQueue {
            let music = ApplicationMusicPlayer.shared
            let queue = music.queue
            if let current = queue.currentEntry {
                let now = folder(current.title, current.subtitle ?? "Sonexo", symbol("waveform")) {
                    $0.showNowPlaying()
                }
                content += sections([now], heading: localized("En reproducción", "Now Playing"))
            }
            content += queueSections()
            // Queue replacement changes the observed object. Rebind after
            // starting playback as well as after selecting another entry.
            queueChanges = queue.objectWillChange.receive(on: DispatchQueue.main).sink { [weak self] _ in
                self?.refreshPlayer()
            }
            stateChanges = music.state.objectWillChange.receive(on: DispatchQueue.main).sink { [weak self] _ in
                self?.refreshPlayer()
            }
        } else {
            queueChanges = nil
            stateChanges = nil
        }
        if !snapshot.queue.isEmpty {
            content += sections(songItems(snapshot.queue), heading: localized("Desde el iPhone", "From iPhone"))
        }
        player.updateSections(content)
        CPNowPlayingTemplate.shared.isUpNextButtonEnabled = hasQueue
        upNext?.updateSections(hasQueue ? queueSections() : [])
    }

    private func queueSections() -> [CPListSection] {
        let queue = ApplicationMusicPlayer.shared.queue
        let entries = queue.entries.prefix(20).map { entry in
            let item = CPListItem(text: entry.title, detailText: entry.subtitle, image: symbol("music.note"))
            item.isPlaying = entry.id == queue.currentEntry?.id && CarMusic.isPlaying
            item.handler = { [weak self] _, done in
                guard let self else { done(); return }
                self.start(done) { try await CarMusic.playEntry(id: entry.id) }
            }
            return item
        }
        return sections(entries, heading: localized("Cola de Sonexo", "Sonexo queue"))
    }

    private func start(_ done: @escaping () -> Void, action: @escaping () async throws -> Void) {
        guard playback == nil else { done(); return }
        playback = Task { [weak self] in
            defer { self?.playback = nil; done() }
            do {
                try await action()
                guard !Task.isCancelled, let self, self.controller != nil else { return }
                CarLibrary.shared.phone?.pauseWebPlayback()
                self.refreshPlayer()
                self.showNowPlaying()
            } catch {
                guard !Task.isCancelled, let self, self.controller?.presentedTemplate == nil else { return }
                let ok = CPAlertAction(title: "OK", style: .default) { _ in }
                let alert = CPAlertTemplate(titleVariants: [error.localizedDescription], actions: [ok])
                self.controller?.presentTemplate(alert, animated: true, completion: nil)
            }
        }
    }

    nonisolated func nowPlayingTemplateUpNextButtonTapped(_ nowPlayingTemplate: CPNowPlayingTemplate) {
        Task { @MainActor [weak self] in self?.openQueue() }
    }

    private func openQueue() {
        guard CarMusic.hasQueue, controller?.topTemplate === CPNowPlayingTemplate.shared else { return }
        let list = CPListTemplate(title: localized("Cola", "Queue"), sections: queueSections())
        upNext = list
        push(list)
    }

    private func showNowPlaying() {
        let now = CPNowPlayingTemplate.shared
        if controller?.topTemplate === now { return }
        if controller?.templates.contains(where: { $0 === now }) == true {
            controller?.pop(to: now, animated: true, completion: nil)
        } else {
            push(now)
        }
    }

    #if DEBUG && targetEnvironment(simulator) && SONEXO_CARPLAY
    var previewPush: ((CPListTemplate) -> Void)?

    // Inspect the real CarPlay row models on a simulator without a head unit.
    // Use only bundled data. Never route taps from this preview to MusicKit.
    func previewLists() async -> [CPListTemplate] {
        let tabs = makeTabs()
        let content = await CarCatalog.load()
        catalog = content
        refresh(CarSnapshot())
        precondition(orbit.itemCount == 0 && maps.itemCount == 4)
        let sample = content.maps.compactMap { $0.songs.first }
        refresh(CarSnapshot(map: content.maps[0].songs, orbit: sample, queue: Array(sample.prefix(3))))
        precondition(orbit.itemCount == sample.count && maps.itemCount == 5)
        return tabs.templates.compactMap { $0 as? CPListTemplate }
    }
    #endif

    private func push(_ template: CPTemplate) {
        #if DEBUG && targetEnvironment(simulator) && SONEXO_CARPLAY
        if let previewPush, let list = template as? CPListTemplate { previewPush(list); return }
        #endif
        guard let controller, controller.templates.count < 5 else { return }
        controller.pushTemplate(template, animated: true, completion: nil)
    }
}
