import CryptoKit
import Foundation

enum Navigation {
    static let home = URL(string: "https://www.sonexo.app/")!
    static let profile = URL(string: "https://www.sonexo.app/#profile")!

    struct SignIn {
        static let scheme = "sonexo-auth"
        let verifier = SymmetricKey(size: .bits256).withUnsafeBytes { base64URL(Data($0)) }

        private static func base64URL(_ data: Data) -> String {
            data.base64EncodedString().replacingOccurrences(of: "+", with: "-")
                .replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
        }

        static func challenge(_ verifier: String) -> String {
            base64URL(Data(SHA256.hash(data: Data(verifier.utf8))))
        }

        func startURL(english: Bool) -> URL {
            home.appending(path: "api/auth").appending(queryItems: [
                URLQueryItem(name: "mobile", value: Self.challenge(verifier)),
                URLQueryItem(name: "lang", value: english ? "en" : "es")
            ])
        }

        static func allowed(_ url: URL) -> Bool {
            isMap(url) && url.host?.lowercased() == home.host
        }

        // Only the system authentication session may deliver this URL.
        // No registered URL handler, untrusted path, query or decoded fragment.
        static func code(_ url: URL) -> String? {
            let prefix = scheme + "://login#"
            guard url.absoluteString.hasPrefix(prefix) else { return nil }
            let code = String(url.absoluteString.dropFirst(prefix.count))
            return code.wholeMatch(of: #/[a-f0-9]{64}\.[a-f0-9]{64}/#) == nil ? nil : code
        }
    }

    enum YouTubeApp: String, CaseIterable {
        case youtube = "YouTube"
        case music = "YouTube Music"

        static func validID(_ id: String) -> Bool {
            id.wholeMatch(of: #/[A-Za-z0-9_-]{11}/#) != nil
        }

        // Accept only the exact player link for the video the listener chose.
        // Build the destination locally, without forwarding unrelated parameters.
        func destination(for link: String, videoID: String) -> URL? {
            guard Self.validID(videoID) else { return nil }
            let path = "/watch?v=\(videoID)"
            let prefix = "https://www.youtube.com" + path
            guard link.hasPrefix(prefix) else { return nil }
            let time = link.dropFirst(prefix.count)
            guard time.isEmpty || time.wholeMatch(of: #/&t=[0-9]{1,8}s/#) != nil else { return nil }
            return watchURL(videoID: videoID, time: String(time))
        }

        func watchURL(videoID: String) -> URL? {
            guard Self.validID(videoID) else { return nil }
            return watchURL(videoID: videoID, time: "")
        }

        private func watchURL(videoID: String, time: String) -> URL? {
            let host = self == .music ? "music.youtube.com" : "www.youtube.com"
            return URL(string: "https://\(host)/watch?v=\(videoID)\(time)")
        }
    }

    static func trusted(_ url: URL) -> Bool {
        url.scheme?.lowercased() == "https" &&
        ["www.sonexo.app", "sonexo.app"].contains(url.host?.lowercased()) &&
        url.user == nil && url.password == nil && (url.port ?? 443) == 443
    }

    static func isMap(_ url: URL) -> Bool {
        guard trusted(url) else { return false }
        return url.path.isEmpty || url.path == "/" ||
            url.path.range(of: #"^/g[A-Za-z0-9_-]{12}/?$"#, options: .regularExpression) != nil
    }

    enum Route { case map, browser, signInHelp, download, cancel }

    // Subframes keep their own origins. This policy only handles top-level
    // requests and new windows, including those opened by embedded players.
    static func route(_ url: URL, newWindow: Bool, link: Bool, download: Bool, fromMap: Bool) -> Route {
        if download && fromMap && url.scheme == "blob",
           let source = URL(string: String(url.absoluteString.dropFirst(5))), trusted(source) {
            return .download
        }
        guard url.scheme == "https", url.user == nil, url.password == nil else { return .cancel }
        if !newWindow && isMap(url) { return .map }
        let host = url.host?.lowercased() ?? ""
        if ["accounts.google.com", "appleid.apple.com"].contains(host) ||
            (host == "github.com" && url.path == "/login/oauth/authorize") ||
            (host == "accounts.spotify.com" && url.path == "/authorize") {
            return .signInHelp
        }
        // Never forward an unprompted redirect or a session callback to the system browser.
        guard link, url.path != "/api/auth" else { return .cancel }
        return .browser
    }

    static func exportName(_ suggestion: String) -> String? {
        let ext = (suggestion as NSString).pathExtension.lowercased()
        guard ["txt", "jpg", "jpeg", "mp4", "webm"].contains(ext) else { return nil }
        return "Sonexo." + ext
    }
}
