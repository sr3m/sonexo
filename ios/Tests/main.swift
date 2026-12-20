// Compile alongside Sonexo/Navigation.swift. No simulator, network or Apple ID required.
import Foundation

func route(_ path: String, newWindow: Bool = false, link: Bool = false,
           download: Bool = false, fromMap: Bool = true) -> Navigation.Route {
    Navigation.route(URL(string: path)!, newWindow: newWindow, link: link, download: download, fromMap: fromMap)
}

precondition(route("https://www.sonexo.app/") == .map)
precondition(route("https://sonexo.app/g1234567890_-") == .map)
precondition(route("https://www.sonexo.app/#ejemplo=bachata") == .map)
precondition(route("https://www.sonexo.app/privacidad", newWindow: true, link: true) == .browser)
precondition(route("https://music.apple.com/us/album/example", link: true) == .browser)
for url in ["https://accounts.google.com/o/oauth2/v2/auth", "https://github.com/login/oauth/authorize",
            "https://appleid.apple.com/auth/authorize", "https://accounts.spotify.com/authorize"] {
    precondition(route(url) == .signInHelp)
}
for url in ["https://www.sonexo.app.example.org", "https://example.org@sonexo.app/",
            "https://sonexo.app:4000/", "http://sonexo.app/", "https://sonexo.app/gshort",
            "https://www.sonexo.app/api/auth?code=example", "javascript:alert(1)", "file:///tmp/"] {
    precondition(route(url) == .cancel)
}
precondition(route("https://www.sonexo.app/api/auth?code=a", link: true) == .cancel)
precondition(route("blob:https://www.sonexo.app/test", download: true) == .download)
precondition(route("blob:https://www.sonexo.app/test", download: true, fromMap: false) == .cancel)
precondition(route("blob:https://example.com/test", download: true) == .cancel)
precondition(Navigation.exportName("../../test.txt") == "Sonexo.txt")
precondition(Navigation.exportName("Sonexo.WEBM") == "Sonexo.webm")
precondition(Navigation.exportName("Sonexo.jpg.exe") == nil)

let id = "AbCdEF123_-"
let watch = "https://www.youtube.com/watch?v=" + id
let youtube = Navigation.YouTubeApp.youtube
let music = Navigation.YouTubeApp.music
precondition(youtube.destination(for: watch, videoID: id)?.absoluteString == watch)
precondition(youtube.destination(for: watch + "&t=83s", videoID: id)?.absoluteString == watch + "&t=83s")
precondition(music.destination(for: watch + "&t=83s", videoID: id)?.absoluteString ==
             "https://music.youtube.com/watch?v=AbCdEF123_-&t=83s")
for invalid in ["", "short", id + "0", "AbCdEF123&x", "AbCdEF123é-", id + "\n"] {
    precondition(!Navigation.YouTubeApp.validID(invalid))
}
for link in ["https://www.youtube.com.example.org/watch?v=" + id, "https://user@www.youtube.com/watch?v=" + id,
             "http://www.youtube.com/watch?v=" + id, "https://www.youtube.com/watch?v=ABCDEFGHIJK",
             watch + "&v=" + id, watch + "&t=-1s", watch + "&t=4.5s", watch + "&t=123456789s",
             watch + "&t=1s&t=2s", watch + "&t=1s#extra", watch + "&list=private"] {
    precondition(youtube.destination(for: link, videoID: id) == nil)
    precondition(music.destination(for: link, videoID: id) == nil)
}
print("Sonexo navigation, export and YouTube handoff checks passed")
