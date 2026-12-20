import SwiftUI

private struct CatalogAlbum: Decodable, Identifiable {
    let title, artist, url: String
    let year: Int
    let tracks: [String]
    let durations: [String]?
    let tempos: [Int]?
    var id: String { url }

    static let all: [Self] = {
        guard let url = Bundle.main.url(forResource: "catalog", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let albums = try? JSONDecoder().decode([Self].self, from: data) else { return [] }
        return albums.sorted { $0.artist.localizedStandardCompare($1.artist) == .orderedAscending }
    }()

    func metadata(at index: Int) -> String {
        var fields: [String] = []
        if let durations, durations.indices.contains(index) { fields.append(durations[index]) }
        if let tempos, tempos.indices.contains(index), tempos[index] > 0 { fields.append("\(tempos[index]) BPM") }
        return fields.joined(separator: "  ·  ")
    }
}

struct CatalogView: View {
    let onSearch: (String) -> Void
    @Environment(\.dismiss) private var dismiss
    @Environment(\.locale) private var locale
    @State private var query = ""
    private let coral = Color(red: 1, green: 0.40, blue: 0.47)

    private func text(_ es: String, _ en: String) -> String {
        locale.language.languageCode == .english ? en : es
    }

    var body: some View {
        let albums = CatalogAlbum.all
        let terms = query.split(whereSeparator: \.isWhitespace)
        NavigationStack {
            List {
                if albums.isEmpty {
                    ContentUnavailableView(text("Catálogo no disponible", "Catalog unavailable"),
                                           systemImage: "opticaldisc")
                } else if terms.isEmpty {
                    Section {
                        ForEach(albums) { album in
                            DisclosureGroup {
                                tracks(album, indices: Array(album.tracks.indices))
                            } label: {
                                albumLabel(album)
                            }
                        }
                    } header: {
                        let count = albums.reduce(0) { $0 + $1.tracks.count }
                        Text(text("\(albums.count) álbumes · \(count) canciones",
                                  "\(albums.count) albums · \(count) songs"))
                    }
                } else {
                    let matches = albums.compactMap { album -> (CatalogAlbum, [Int])? in
                        let indices = album.tracks.indices.filter { index in
                            let entry = "\(album.artist) \(album.title) \(album.tracks[index])"
                            return terms.allSatisfy { entry.localizedStandardContains(String($0)) }
                        }
                        return indices.isEmpty ? nil : (album, indices)
                    }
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

    private func tracks(_ album: CatalogAlbum, indices: [Int]) -> some View {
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
