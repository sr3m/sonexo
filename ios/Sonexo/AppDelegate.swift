import AVFoundation
import UIKit

func localized(_ spanish: String, _ english: String) -> String {
    Bundle.main.preferredLocalizations.first == "en" ? english : spanish
}

enum Shortcut: String, CaseIterable {
    case search, orbit, catalog, share

    var item: UIApplicationShortcutItem {
        let title: String
        let icon: String
        switch self {
        case .search: title = localized("Buscar música", "Search music"); icon = "magnifyingglass"
        case .orbit: title = localized("Mi Órbita", "My Orbit"); icon = "circle.grid.cross"
        case .catalog: title = localized("Catálogo sin conexión", "Offline catalog"); icon = "opticaldisc"
        case .share: title = localized("Compartir Sonexo web", "Share Sonexo web"); icon = "square.and.arrow.up"
        }
        return UIApplicationShortcutItem(type: rawValue, localizedTitle: title,
                                         localizedSubtitle: nil, icon: .init(systemImageName: icon))
    }
}

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        // WebKit activates playback when media starts. Opening the catalog
        // alone should never interrupt audio from another app.
        do {
            try AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback)
        } catch {
            NSLog("Unable to configure PiP playback: %@", error.localizedDescription)
        }
        application.shortcutItems = Shortcut.allCases.map(\.item)
        return true
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let controller = MapController()
        var launchAction = options.shortcutItem.flatMap { Shortcut(rawValue: $0.type) }
        #if DEBUG
        // Exercise the cold-start path with simctl or the scheme's launch arguments.
        let arguments = ProcessInfo.processInfo.arguments
        if let index = arguments.firstIndex(of: "-SonexoShortcut"), index + 1 < arguments.count {
            launchAction = Shortcut(rawValue: arguments[index + 1])
        }
        #endif
        if let launchAction { controller.perform(launchAction) }
        let window = UIWindow(windowScene: scene)
        self.window = window
        window.rootViewController = controller
        window.makeKeyAndVisible()
    }

    func windowScene(_ windowScene: UIWindowScene, performActionFor item: UIApplicationShortcutItem,
                     completionHandler: @escaping (Bool) -> Void) {
        guard let controller = window?.rootViewController as? MapController,
              let shortcut = Shortcut(rawValue: item.type) else { completionHandler(false); return }
        controller.perform(shortcut)
        completionHandler(true)
    }
}
