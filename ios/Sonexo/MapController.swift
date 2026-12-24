import AuthenticationServices
import AVFoundation
import SwiftUI
import WebKit

// Keep the WebKit user content controller from retaining the entire scene.
private final class MenuHandler: NSObject, WKScriptMessageHandler {
    weak var owner: MapController?

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let url = message.frameInfo.request.url,
              Navigation.isMap(url), let value = message.body as? String else { return }
        if message.name == "carPlayData" {
            // The page can invalidate a stale profile, never supply a song,
            // ask for access to Music or issue a playback command.
            if value == "clear", Navigation.SignIn.allowed(url) { owner?.resetCarSession() }
            return
        }
        if message.name == "signIn" {
            guard Navigation.SignIn.allowed(url), value == "es" || value == "en" else { return }
            owner?.signIn(english: value == "en")
            return
        }
        if message.name == "youtube" {
            if Navigation.YouTubeApp.validID(value) { owner?.chooseYouTubeApp(videoID: value) }
            return
        }
        guard value == "open" else { return }
        switch message.name {
        case "carPlaySetup": owner?.showCarSetup()
        case "catalog": owner?.perform(.catalog)
        case "share": owner?.perform(.share)
        case "accountHelp": owner?.showSignInHelp(spotify: false)
        default: break
        }
    }
}

final class MapController: UIViewController, WKNavigationDelegate, WKUIDelegate, ASWebAuthenticationPresentationContextProviding, CarPhone {
    private lazy var web = makeWebView()
    private static let mapActions = script("MapActions")
    private var cover: UIHostingController<StartupView>?
    private var pending: (Shortcut, String)?
    private var loading: Task<Void, Never>?
    private var deadline: Task<Void, Never>?
    private var activeNavigation: WKNavigation?
    private var authentication: ASWebAuthenticationSession?
    private var opening = true
    private var ready = false
    private var failed = false
    private var deferredMap = false
    private let exports = Exports()
    private var carSession = false
    private var carRequest = 0
    var sceneActive = true {
        didSet {
            updateMapDisplay()
            if !sceneActive { requestCarSnapshot() }
        }
    }
    private var sheetOpen = false {
        didSet {
            cover?.rootView.behindSheet = sheetOpen
            updateMapDisplay()
        }
    }

    private static func script(_ name: String) -> String? {
        guard let url = Bundle.main.url(forResource: name, withExtension: "js") else { return nil }
        return try? String(contentsOf: url, encoding: .utf8)
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "Background") ?? .black
        view.tintColor = UIColor(red: 1, green: 0.35, blue: 0.44, alpha: 1)
        exports.owner = self
        // A cold catalog or share shortcut needs neither WebKit nor an audio session.
        deferredMap = pending?.0 == .catalog || pending?.0 == .share
        opening = !deferredMap
        if !deferredMap { loadMap() }
    }

    private func makeWebView() -> WKWebView {
        NotificationCenter.default.addObserver(self, selector: #selector(powerStateChanged),
                                               name: .NSProcessInfoPowerStateDidChange, object: nil)
        // WebKit activates the session only when media starts.
        do {
            try AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback)
        } catch {
            NSLog("Unable to configure PiP playback: %@", error.localizedDescription)
        }

        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.allowsInlineMediaPlayback = true
        configuration.allowsAirPlayForMediaPlayback = true
        configuration.allowsPictureInPictureMediaPlayback = true
        configuration.preferences.isElementFullscreenEnabled = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        if let source = Self.script("PictureInPicture") {
            configuration.userContentController.addUserScript(WKUserScript(
                source: source, injectionTime: .atDocumentStart, forMainFrameOnly: false, in: .defaultClient))
        }
        if let source = Self.script("Menu") {
            let handler = MenuHandler()
            handler.owner = self
            let content = configuration.userContentController
            content.add(handler, contentWorld: .defaultClient, name: "catalog")
            content.add(handler, contentWorld: .defaultClient, name: "share")
            content.add(handler, contentWorld: .defaultClient, name: "signIn")
            content.add(handler, contentWorld: .defaultClient, name: "accountHelp")
            content.add(handler, contentWorld: .defaultClient, name: "youtube")
            #if SONEXO_CARPLAY
            if UIDevice.current.userInterfaceIdiom == .phone {
                CarLibrary.shared.phone = self
                content.add(handler, contentWorld: .defaultClient, name: "carPlaySetup")
                content.add(handler, contentWorld: .page, name: "carPlayData")
            }
            #endif
            content.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentEnd,
                                              forMainFrameOnly: true, in: .defaultClient))
        }
        let web = WKWebView(frame: view.bounds, configuration: configuration)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        // Sonexo uses viewport-fit=cover and CSS safe-area-inset-* on all four sides.
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.allowsBackForwardNavigationGestures = false
        view.insertSubview(web, at: 0)
        return web
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        runPending()
    }

    override var keyCommands: [UIKeyCommand]? {
        [
            UIKeyCommand(title: Shortcut.search.item.localizedTitle, action: #selector(search),
                         input: "f", modifierFlags: .command),
            UIKeyCommand(title: Shortcut.orbit.item.localizedTitle, action: #selector(orbit),
                         input: "o", modifierFlags: .command),
            UIKeyCommand(title: Shortcut.catalog.item.localizedTitle, action: #selector(catalog),
                         input: "l", modifierFlags: .command)
        ]
    }

    @objc private func search() { perform(.search) }
    @objc private func orbit() { perform(.orbit) }
    @objc private func catalog() { perform(.catalog) }

    func perform(_ action: Shortcut, term: String = "") {
        pending = (action, term)
        if failed && (action == .search || action == .orbit) { loadMap() }
        runPending()
    }

    private func runPending() {
        guard let (action, term) = pending, viewIfLoaded?.window != nil,
              presentedViewController == nil else { return }
        if action == .catalog {
            pending = nil
            sheetOpen = true
            let catalog = CatalogView { [weak self] query in
                self?.dismiss(animated: true) { self?.perform(.search, term: query) }
            }
            let modal = UIHostingController(rootView: catalog.onDisappear { [weak self] in
                self?.resumeMap()
            })
            present(modal, animated: !deferredMap)
        } else if action == .share {
            pending = nil
            sheetOpen = true
            // Share only the public homepage, even when a private map is open.
            shareURL(Navigation.home) { [weak self] in self?.resumeMap() }
        } else if ready {
            pending = nil
            runAction(action.rawValue, term: term)
        }
    }

    private func resumeMap() {
        sheetOpen = false
        guard deferredMap else { runPending(); return }
        deferredMap = false
        loadMap()
    }

    fileprivate func showCarSetup() {
        guard ready, carSession, presentedViewController == nil else { return }
        sheetOpen = true
        let setup = CarMusicSetup().onDisappear { [weak self] in
            CarLibrary.shared.syncPreference()
            self?.resumeMap()
            self?.requestCarSnapshot()
        }
        present(UIHostingController(rootView: setup), animated: true)
    }

    fileprivate func resetCarSession() {
        carSession = false
        carRequest += 1
        CarLibrary.shared.update(CarSnapshot())
    }

    func requestCarSnapshot() {
        guard ready, carSession, web.url.map(Navigation.SignIn.allowed) == true else { return }
        carRequest += 1
        let ticket = carRequest
        web.callAsyncJavaScript("""
            const detail = {};
            document.dispatchEvent(new CustomEvent('sonexo:ios:carplay', {detail}));
            return JSON.stringify(detail.snapshot ?? null);
            """, arguments: [:], in: nil, in: .page) { [weak self] result in
            guard let self, self.ready, self.carSession, ticket == self.carRequest,
                  case let .success(value) = result, let json = value as? String,
                  let snapshot = CarSnapshot.decode(Data(json.utf8)) else { return }
            CarLibrary.shared.update(snapshot)
        }
    }

    func pauseWebPlayback() {
        guard ready, carSession, web.url.map(Navigation.SignIn.allowed) == true else { return }
        web.evaluateJavaScript("document.dispatchEvent(new Event('sonexo:ios:carplay:playing'))")
        web.pauseAllMediaPlayback()
    }

    @objc private nonisolated func powerStateChanged(_ notification: Notification) {
        Task { @MainActor [weak self] in self?.updateMapDisplay() }
    }

    // Pause only drawing. A sheet or an inactive scene must not simulate a
    // page navigation, interrupt the media session or change PiP state.
    private func updateMapDisplay() {
        guard ready, web.url.map(Navigation.isMap) == true else { return }
        web.callAsyncJavaScript(
            "document.dispatchEvent(new CustomEvent('sonexo:ios:display', {detail:{covered, saving}}))",
            arguments: ["covered": sheetOpen || !sceneActive, "saving": ProcessInfo.processInfo.isLowPowerModeEnabled],
            in: nil, in: .page, completionHandler: nil)
    }

    private func loadMap() {
        showCover(failure: false)
        activeNavigation = web.load(URLRequest(url: Navigation.home, timeoutInterval: 20))
        if activeNavigation == nil { showCover(failure: true) }
    }

    private func showCover(failure: Bool) {
        loading?.cancel()
        deadline?.cancel()
        failed = failure
        if failure { opening = false }
        ready = false
        if cover?.rootView.failed == failure { return }
        let state = StartupView(failed: failure, retry: { [weak self] in self?.loadMap() },
                                catalog: { [weak self] in self?.catalog() },
                                behindSheet: sheetOpen, opening: opening)
        if let cover {
            cover.rootView = state
        } else {
            let controller = UIHostingController(rootView: state)
            addChild(controller)
            controller.view.frame = view.bounds
            controller.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            view.addSubview(controller.view)
            controller.didMove(toParent: self)
            cover = controller
        }
        web.accessibilityElementsHidden = true
    }

    private func revealMap() {
        deadline?.cancel()
        opening = false
        if !ready {
            ready = true
            updateMapDisplay()
            #if SONEXO_CARPLAY
            if CarLibrary.shared.phone === self, web.url.map(Navigation.SignIn.allowed) == true {
                carSession = true
                if CarMusic.isPlaying { pauseWebPlayback() }
                requestCarSnapshot()
            }
            #endif
        }
        web.accessibilityElementsHidden = false
        if let outgoing = cover {
            // Detach this particular cover even if another navigation begins during the fade.
            cover = nil
            outgoing.view.isUserInteractionEnabled = false
            outgoing.view.accessibilityElementsHidden = true
            outgoing.willMove(toParent: nil)
            UIView.animate(withDuration: UIAccessibility.isReduceMotionEnabled ? 0 : 0.26,
                           delay: 0, options: [.curveEaseOut, .allowUserInteraction]) {
                outgoing.view.alpha = 0
            } completion: { _ in
                outgoing.view.removeFromSuperview()
                outgoing.removeFromParent()
            }
        }
        runPending()
    }

    private func runAction(_ action: String, term: String = "") {
        guard let url = web.url, Navigation.isMap(url), let code = Self.mapActions else {
            showCover(failure: true)
            return
        }
        loading?.cancel()
        loading = Task { [weak self] in
            let result = try? await self?.web.callAsyncJavaScript(code,
                arguments: ["action": action, "term": term], in: nil, contentWorld: .page)
            guard let self, !Task.isCancelled else { return }
            guard result as? Bool == true else { showCover(failure: true); return }
            revealMap()
        }
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        carRequest += 1
        carSession = false
        activeNavigation = navigation
        showCover(failure: false)
        // Bound the entire startup, including the map's JavaScript readiness check.
        deadline = Task { [weak self] in
            do { try await Task.sleep(for: .seconds(30)) } catch { return }
            self?.showCover(failure: true)
        }
    }

    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        #if SONEXO_CARPLAY
        if navigation === activeNavigation, CarLibrary.shared.phone === self { resetCarSession() }
        #endif
        // Wait for the map controls in the new document, independently of
        // artwork, analytics and embedded players that may hold up didFinish.
        if navigation === activeNavigation && !failed { runAction("ready") }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if navigation === activeNavigation, (error as? URLError)?.code != .cancelled { showCover(failure: true) }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if navigation === activeNavigation, (error as? URLError)?.code != .cancelled { showCover(failure: true) }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        showCover(failure: true)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if action.targetFrame?.isMainFrame == false {
            decisionHandler(action.shouldPerformDownload ? .cancel : .allow)
            return
        }
        let fromMap = action.sourceFrame.isMainFrame &&
            action.sourceFrame.request.url.map(Navigation.isMap) == true
        switch Navigation.route(url, newWindow: action.targetFrame == nil,
                                link: action.navigationType == .linkActivated,
                                download: action.shouldPerformDownload, fromMap: fromMap) {
        case .map: decisionHandler(.allow)
        case .download: decisionHandler(.download)
        case .cancel: decisionHandler(.cancel)
        case .browser:
            decisionHandler(.cancel)
            UIApplication.shared.open(url)
        case .signInHelp:
            decisionHandler(.cancel)
            if fromMap { showSignInHelp(spotify: url.host == "accounts.spotify.com") }
        }
    }

    fileprivate func chooseYouTubeApp(videoID: String) {
        guard presentedViewController == nil, web.url.map(Navigation.isMap) == true else { return }
        let sheet = UIAlertController(
            title: localized("Seguir en segundo plano", "Continue in the background"),
            message: localized("Elige dónde seguir escuchando esta canción. Para escuchar música con la pantalla bloqueada necesitas Premium en la app que elijas.",
                               "Choose where to continue this song. Listening to music with the screen locked requires Premium in the app you choose."),
            preferredStyle: .actionSheet)
        for app in Navigation.YouTubeApp.allCases {
            sheet.addAction(UIAlertAction(title: app.rawValue, style: .default) { [weak self] _ in
                Task { await self?.continueVideo(videoID, in: app) }
            })
        }
        sheet.addAction(UIAlertAction(title: localized("Cancelar", "Cancel"), style: .cancel))
        if let popover = sheet.popoverPresentationController {
            popover.sourceView = view
            popover.sourceRect = CGRect(x: view.bounds.midX, y: view.safeAreaLayoutGuide.layoutFrame.maxY,
                                        width: 1, height: 1)
            popover.permittedArrowDirections = .down
        }
        present(sheet, animated: true)
    }

    private func continueVideo(_ id: String, in app: Navigation.YouTubeApp) async {
        guard web.url.map(Navigation.isMap) == true else { return }
        let result = try? await web.callAsyncJavaScript("return globalThis.sonexoHandoff?.(videoID) ?? null",
            arguments: ["videoID": id], in: nil, contentWorld: .defaultClient)
        guard let link = result as? String, let url = app.destination(for: link, videoID: id) else {
            let alert = UIAlertController(title: localized("El video ya no está disponible", "Video no longer available"),
                message: localized("Vuelve a elegir la canción en el reproductor.", "Choose the song again in the player."),
                preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "OK", style: .default))
            present(alert, animated: true)
            return
        }
        // A web browser cannot promise lock-screen playback. Ask before using it.
        if await UIApplication.shared.open(url, options: [.universalLinksOnly: true]) { return }
        let alert = UIAlertController(
            title: localized("No se pudo abrir \(app.rawValue)", "Couldn’t open \(app.rawValue)"),
            message: localized("Comprueba que tienes la app instalada y que abre enlaces. La canción quedó en pausa en Sonexo.",
                               "Check that the app is installed and opens links. The song is paused in Sonexo."),
            preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: localized("Abrir enlace", "Open link"), style: .default) { _ in
            UIApplication.shared.open(url)
        })
        alert.addAction(UIAlertAction(title: localized("Volver a Sonexo", "Back to Sonexo"), style: .cancel))
        present(alert, animated: true)
    }

    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        // signIn checks that the scene has a window before starting the sheet.
        view.window!
    }

    fileprivate func signIn(english: Bool) {
        guard authentication == nil, ready, viewIfLoaded?.window != nil, presentedViewController == nil,
              web.url.map(Navigation.SignIn.allowed) == true else { return }
        let request = Navigation.SignIn()
        let navigation = activeNavigation
        let completion: ASWebAuthenticationSession.CompletionHandler = { [weak self] callback, error in
            Task { @MainActor in
                guard let self else { return }
                defer { self.authentication = nil }
                guard (error as? ASWebAuthenticationSessionError)?.code != .canceledLogin,
                      self.activeNavigation === navigation, self.ready,
                      self.web.url.map(Navigation.SignIn.allowed) == true else { return }
                guard error == nil, let callback, let code = Navigation.SignIn.code(callback) else {
                    self.signInFailed()
                    return
                }
                // Redeem inside the original WebKit data store. The server sets
                // the app's HttpOnly cookie directly, without copying Safari cookies.
                let ok = try? await self.web.callAsyncJavaScript(
                    "return await globalThis.sonexoRedeem(code, verifier)",
                    arguments: ["code": code, "verifier": request.verifier], in: nil, contentWorld: .defaultClient)
                if ok as? Bool != true && self.activeNavigation === navigation && self.ready {
                    self.signInFailed()
                }
            }
        }
        let url = request.startURL(english: english)
        let session: ASWebAuthenticationSession
        if #available(iOS 17.4, *) {
            session = ASWebAuthenticationSession(url: url, callback: .customScheme(Navigation.SignIn.scheme),
                                                 completionHandler: completion)
        } else {
            session = ASWebAuthenticationSession(url: url, callbackURLScheme: Navigation.SignIn.scheme,
                                                 completionHandler: completion)
        }
        session.presentationContextProvider = self
        authentication = session
        if !session.start() {
            authentication = nil
            signInFailed()
        }
    }

    private func signInFailed() {
        guard presentedViewController == nil else { return }
        let message = localized("No se pudo completar el inicio de sesión. Comprueba tu conexión y vuelve a intentarlo desde Mi perfil.",
                                "Sign-in could not be completed. Check your connection and try again from My profile.")
        let alert = UIAlertController(title: "Sonexo", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default))
        present(alert, animated: true)
    }

    fileprivate func showSignInHelp(spotify: Bool) {
        guard presentedViewController == nil else { return }
        let message = spotify
            ? localized("Para vincular Spotify, abre Sonexo en el navegador e inicia sesión con tu mismo perfil.",
                        "To link Spotify, open Sonexo in your browser and sign in to the same profile.")
            : localized("Para gestionar los métodos de acceso o eliminar una cuenta vinculada a un proveedor, abre Sonexo en el navegador e inicia sesión con tu mismo perfil.",
                        "To manage sign-in methods or delete a provider account, open Sonexo in the browser and sign in to the same profile.")
        let alert = UIAlertController(title: "Sonexo", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: localized("Cancelar", "Cancel"), style: .cancel))
        alert.addAction(UIAlertAction(title: localized("Abrir en el navegador", "Open in browser"), style: .default) { _ in
            UIApplication.shared.open(Navigation.profile)
        })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard frame.isMainFrame, frame.request.url.map(Navigation.isMap) == true,
              presentedViewController == nil else { completionHandler(false); return }
        let alert = UIAlertController(title: "Sonexo", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: localized("Cancelar", "Cancel"), style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: localized("Confirmar", "Confirm"), style: .destructive) { _ in completionHandler(true) })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = exports
    }
}
