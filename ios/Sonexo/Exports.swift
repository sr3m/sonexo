import UIKit
import WebKit

extension UIViewController {
    func shareURL(_ url: URL, onDismiss: (() -> Void)? = nil) {
        let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        sheet.completionWithItemsHandler = { _, _, _, _ in onDismiss?() }
        if let popover = sheet.popoverPresentationController {
            popover.sourceView = view
            popover.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            popover.permittedArrowDirections = []
        }
        present(sheet, animated: true)
    }
}

@MainActor
final class Exports: NSObject, WKDownloadDelegate {
    weak var owner: UIViewController?
    private var files: [WKDownload: URL] = [:]

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse,
                  suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        guard let name = Navigation.exportName(suggestedFilename) else { completionHandler(nil); return }
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        do {
            try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: false)
            let url = folder.appendingPathComponent(name)
            files[download] = url
            completionHandler(url)
        } catch {
            completionHandler(nil)
        }
    }

    func downloadDidFinish(_ download: WKDownload) {
        guard let url = files.removeValue(forKey: download) else { return }
        let cleanup = { try? FileManager.default.removeItem(at: url.deletingLastPathComponent()) }
        guard let owner, owner.presentedViewController == nil else { cleanup(); return }
        owner.shareURL(url) { cleanup() }
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        if let url = files.removeValue(forKey: download) {
            try? FileManager.default.removeItem(at: url.deletingLastPathComponent())
        }
        guard let owner, owner.presentedViewController == nil else { return }
        let alert = UIAlertController(title: "Sonexo", message: localized("No se pudo guardar el archivo.",
                                                                          "Couldn’t save the file."), preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default))
        owner.present(alert, animated: true)
    }
}
