import SwiftUI

struct CatalogView: View {
    let onSearch: (String) -> Void
    @Environment(\.dismiss) private var dismiss
    @Environment(\.locale) private var locale
    @State private var query = ""
    @State private var page: OfflineCatalog.Page?
    private let coral = Color(red: 1, green: 0.40, blue: 0.47)

    private func text(_ es: String, _ en: String) -> String {
        locale.language.languageCode == .english ? en : es
    }

    var body: some View {
        NavigationStack {
            List {
                switch page {
                case nil:
                    ProgressView()
                case .unavailable:
                    ContentUnavailableView(text("Catálogo no disponible", "Catalog unavailable"),
                                           systemImage: "opticaldisc")
                case let .albums(albums, count):
                    Section {
                        ForEach(albums) { album in
                            DisclosureGroup {
                                tracks(album, indices: album.tracks.indices)
                            } label: {
                                albumLabel(album)
                            }
                        }
                    } header: {
                        Text(text("\(albums.count) álbumes · \(count) canciones",
                                  "\(albums.count) albums · \(count) songs"))
                    }
                case let .matches(matches):
                    if matches.isEmpty {
                        ContentUnavailableView.search(text: query)
                    }
                    ForEach(matches, id: \.0.id) { album, indices in
                        Section {
                            tracks(album, indices: indices)
                        } header: {
                            albumLabel(album).textCase(nil)
                        }
                    }
                }
            }
            .task(id: query) {
                let result = await OfflineCatalog.shared.page(for: query)
                guard !Task.isCancelled else { return }
                page = result
            }
            .navigationTitle(text("Catálogo sin conexión", "Offline catalog"))
            .navigationBarTitleDisplayMode(.inline)
            .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always),
                        prompt: text("Canción, artista o álbum", "Song, artist or album"))
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button(text("Cerrar", "Close")) { dismiss() }
                }
            }
        }
        .preferredColorScheme(.dark)
        .tint(coral)
    }

    private func albumLabel(_ album: CatalogAlbum) -> some View {
        HStack(spacing: 12) {
            Image(systemName: "opticaldisc.fill")
                .font(.title).foregroundStyle(coral.gradient).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 3) {
                Text(album.title).font(.headline).foregroundStyle(.primary)
                Text("\(album.artist) · \(String(album.year))").font(.subheadline).foregroundStyle(.secondary)
            }
        }
        .padding(.vertical, 5)
    }

    private func tracks(_ album: CatalogAlbum, indices: some RandomAccessCollection<Int>) -> some View {
        ForEach(indices, id: \.self) { index in
            let title = album.tracks[index]
            let metadata = album.metadata(at: index)
            Button {
                onSearch("\(title) \(album.artist)")
            } label: {
                HStack {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(title).foregroundStyle(.primary)
                        if !metadata.isEmpty {
                            Text(metadata).font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                        }
                    }
                    Spacer()
                    Image(systemName: "magnifyingglass").foregroundStyle(coral)
                }
                .frame(minHeight: 44)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityHint(text("Buscar en el mapa de Sonexo", "Search on the Sonexo map"))
        }
    }
}
